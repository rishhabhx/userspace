import { readLink, SAFE_PROTOCOLS } from "./link.ts"
import type { ParserOptions, Segment } from "./parser.ts"
import { createSgr, isSameStyle, PLAIN, type Style } from "./style.ts"
import { createTokenizer, type Csi } from "./tokenizer.ts"
import { charWidth } from "./width.ts"

export type ScreenOptions = ParserOptions & {
  /** Wraps lines at this width. Set it to the width of the PTY, if there is one. */
  columns?: number
  /** Height of the part that can still change. Match the PTY. Defaults to 24. */
  rows?: number
  /** Keeps only this many lines, dropping the oldest. Unlimited by default. */
  maxLines?: number
}

/** A line as shown. It is replaced, never changed, so it can be memoized. */
export type Line = {
  /** Stays the same while the line is updated, and is never reused. */
  readonly id: number
  readonly segments: readonly Segment[]
}

export type Screen = {
  write(chunk: string): void
  /** Flushes a partial character. The screen stays readable and writable. */
  end(): void
  /** What a person would see. The same array until something changes. */
  lines(): readonly Line[]
  /** How many lines `maxLines` has dropped. */
  readonly droppedLines: number
  /** Back to an empty screen. */
  reset(): void
}

/** A row of cells. The right half of a wide character is an empty string. */
type Row = {
  id: number
  chars: string[]
  styles: Style[]
  links: (string | undefined)[]
  snapshot: Line | null
}

type Cursor = { x: number; y: number; style: Style }

/**
 * Rows, with the index of the first one on screen. Rows above it have scrolled
 * away and can no longer change. `x` may be one past the last column: the line
 * only wraps once another character follows.
 */
type Buffer = {
  rows: Row[]
  base: number
  x: number
  y: number
  saved: Cursor
}

const TAB = 8

/**
 * No terminal is larger. Without a limit, a few bytes of cursor movement could
 * make a line of billions of cells.
 */
const MAX_COUNT = 1_000

/** Old lines are dropped this many at a time, since shifting rows is slow. */
const TRIM_BATCH = 256

/**
 * Follows the cursor the way a terminal does, so spinners, progress bars and
 * redrawn lines end up as the lines a person would see. A line feed also
 * returns to the first column, since captured output rarely has `\r\n`.
 */
export function createScreen({
  columns = Infinity,
  rows: height = 24,
  maxLines = Infinity,
  protocols = SAFE_PROTOCOLS,
}: ScreenOptions = {}): Screen {
  const applySgr = createSgr()
  let nextId = 0
  let main = createBuffer()
  let buffer = main
  let style: Style = PLAIN
  let link: string | undefined
  let dropped = 0
  let view: readonly Line[] | null = null
  /** Lines that still exist, but are over the limit. */
  let hidden = 0

  const createRow = (): Row => ({
    id: nextId++,
    chars: [],
    styles: [],
    links: [],
    snapshot: null,
  })

  const bottom = () => buffer.base + height - 1

  /** The last column, where movement stops. */
  const column = () => Math.min(buffer.x, columns - 1)

  /** The row at an index, ready to be changed. */
  const rowAt = (index: number): Row => {
    while (buffer.rows.length <= index) buffer.rows.push(createRow())
    const row = buffer.rows[index] as Row
    row.snapshot = null
    view = null
    return row
  }

  const currentRow = () => rowAt(buffer.y)

  const setCell = (row: Row, index: number, char: string, look: Style) => {
    for (let i = row.chars.length; i < index; i++) {
      row.chars[i] = " "
      row.styles[i] = PLAIN
      row.links[i] = undefined
    }
    row.chars[index] = char
    row.styles[index] = look
    row.links[index] = look === PLAIN && char === " " ? undefined : link
  }

  /** Half of a wide character is not a character, so it becomes a space. */
  const splitAt = (row: Row, index: number) => {
    if (index > 0 && row.chars[index] === "") {
      row.chars[index - 1] = " "
      row.chars[index] = " "
    }
  }

  const blank = (row: Row, from: number, to: number) => {
    const end = Math.min(to, row.chars.length)
    if (from >= end) return
    splitAt(row, from)
    splitAt(row, end)
    for (let i = from; i < end; i++) {
      row.chars[i] = " "
      row.styles[i] = PLAIN
      row.links[i] = undefined
    }
  }

  const truncate = (row: Row, length: number) => {
    if (row.chars.length <= length) return
    splitAt(row, length)
    row.chars.length = row.styles.length = row.links.length = length
  }

  const clear = (index: number) => {
    if (index < buffer.rows.length) truncate(rowAt(index), 0)
  }

  /** Removes rows on screen, filling up with blank ones from the bottom. */
  const removeRows = (index: number, count: number) => {
    buffer.rows.splice(index, Math.min(count, bottom() - index + 1))
    view = null
  }

  /** Inserts blank rows, pushing the last ones off the bottom of the screen. */
  const insertRows = (index: number, count: number) => {
    const amount = Math.min(count, bottom() - index + 1)
    buffer.rows.splice(index, 0, ...Array.from({ length: amount }, createRow))
    buffer.rows.length = Math.min(buffer.rows.length, bottom() + 1)
    view = null
  }

  const lineFeed = () => {
    currentRow()

    if (buffer.y < bottom()) {
      buffer.y++
    } else if (buffer === main) {
      buffer.base++
      buffer.y++
      freeze()
    } else {
      // The alternate screen keeps nothing that scrolls away.
      buffer.rows.shift()
    }

    currentRow()
  }

  /** A row that has scrolled away needs its text, but no longer its cells. */
  const freeze = () => {
    const row = buffer.rows[buffer.base - 1]

    if (row) {
      row.snapshot = snapshot(row)
      row.chars = row.styles = row.links = []
    }

    const excess = Math.min(
      buffer.base,
      buffer.rows.length - Math.max(maxLines, height)
    )

    if (excess >= TRIM_BATCH) {
      buffer.rows.splice(0, excess)
      buffer.base -= excess
      buffer.y -= excess
      buffer.saved.y -= excess
      dropped += excess
    }
  }

  const write = (text: string) => {
    let row = currentRow()

    for (const char of text) {
      const width = charWidth(char)

      if (width === 0) {
        let target = Math.min(buffer.x, row.chars.length) - 1
        while (target > 0 && row.chars[target] === "") target--
        if (target >= 0) row.chars[target] += char
        continue
      }

      if (buffer.x + width > columns && buffer.x > 0) {
        // A wide character that does not fit leaves its column empty.
        truncate(row, buffer.x)
        buffer.x = 0
        lineFeed()
        row = currentRow()
      }

      splitAt(row, buffer.x)
      splitAt(row, buffer.x + width)
      setCell(row, buffer.x, char, style)
      if (width === 2) setCell(row, buffer.x + 1, "", style)

      buffer.x += width
    }
  }

  const control = (code: number) => {
    switch (code) {
      case 0x08:
        buffer.x = Math.max(0, column() - 1)
        break
      case 0x09:
        if (buffer.x < columns) {
          const next = (Math.floor(buffer.x / TAB) + 1) * TAB
          buffer.x = Math.min(next, columns - 1)
        }
        break
      case 0x0a:
      case 0x0b:
      case 0x0c:
      case 0x85:
        buffer.x = 0
        lineFeed()
        break
      case 0x0d:
        buffer.x = 0
        break
    }
  }

  const moveTo = (x: number, y: number) => {
    buffer.x = Math.max(0, Math.min(x, Math.min(columns, MAX_COUNT) - 1))
    buffer.y = Math.max(buffer.base, Math.min(y, bottom()))
  }

  const eraseLine = (mode: number) => {
    const row = currentRow()
    if (mode === 0) truncate(row, buffer.x)
    else if (mode === 1) blank(row, 0, buffer.x + 1)
    else if (mode === 2) truncate(row, 0)
  }

  const eraseDisplay = (mode: number) => {
    if (mode === 0) {
      eraseLine(0)
      buffer.rows.length = Math.min(buffer.rows.length, buffer.y + 1)
    } else if (mode === 1) {
      for (let i = buffer.base; i < buffer.y; i++) clear(i)
      eraseLine(1)
    } else if (mode === 2) {
      for (let i = buffer.base; i <= bottom(); i++) clear(i)
    } else if (mode === 3) {
      buffer.rows.splice(0, buffer.base)
      buffer.y -= buffer.base
      buffer.saved.y -= buffer.base
      buffer.base = 0
    }

    view = null
  }

  const deleteChars = (count: number) => {
    const row = currentRow()
    const x = (buffer.x = column())
    splitAt(row, x)
    splitAt(row, x + count)
    row.chars.splice(x, count)
    row.styles.splice(x, count)
    row.links.splice(x, count)
  }

  const insertChars = (count: number) => {
    const row = currentRow()
    const x = (buffer.x = column())
    if (x >= row.chars.length) return

    const limit = Math.min(columns, MAX_COUNT)
    const amount = Math.max(0, Math.min(count, limit - x))

    // Everything after the cursor is pushed off the line.
    if (x + amount >= limit) {
      truncate(row, x)
      return
    }

    splitAt(row, x)
    row.chars.splice(x, 0, ...fill(amount, " "))
    row.styles.splice(x, 0, ...fill(amount, PLAIN))
    row.links.splice(x, 0, ...fill(amount, undefined))
    truncate(row, limit)
  }

  const save = () => {
    buffer.saved = { x: buffer.x, y: buffer.y, style }
  }

  const restore = () => {
    style = buffer.saved.style
    moveTo(buffer.saved.x, buffer.saved.y)
  }

  /** Switches to a blank second screen, or back to what was there before. */
  const setAlternate = (on: boolean) => {
    if (on === (buffer !== main)) return

    const { x, y, base } = buffer
    buffer = on ? createBuffer() : main
    buffer.x = x
    buffer.y = buffer.base + (y - base)
    view = null
  }

  const setMode = (mode: string, on: boolean) => {
    switch (mode) {
      case "47":
      case "1047":
        setAlternate(on)
        break
      case "1048":
        if (on) save()
        else restore()
        break
      case "1049":
        if (on) save()
        setAlternate(on)
        if (!on) restore()
        break
    }
  }

  const csi = ({ prefix, params, intermediates, final }: Csi) => {
    if (intermediates) return

    if (prefix) {
      if (prefix === "?" && (final === "h" || final === "l")) {
        for (const mode of params.split(";")) setMode(mode, final === "h")
      }
      return
    }

    if (final === "m") {
      style = applySgr(style, params)
      return
    }

    const [first = 0, second = 0] = params
      .split(";")
      .map((value) => Number.parseInt(value, 10) || 0)
    const count = Math.min(first || 1, MAX_COUNT)

    switch (final) {
      case "A":
        moveTo(column(), buffer.y - count)
        break
      case "B":
      case "e":
        moveTo(column(), buffer.y + count)
        break
      case "C":
      case "a":
        moveTo(column() + count, buffer.y)
        break
      case "D":
        moveTo(column() - count, buffer.y)
        break
      case "E":
        moveTo(0, buffer.y + count)
        break
      case "F":
        moveTo(0, buffer.y - count)
        break
      case "G":
      case "`":
        moveTo(count - 1, buffer.y)
        break
      case "d":
        moveTo(column(), buffer.base + count - 1)
        break
      case "H":
      case "f":
        moveTo(Math.min(second || 1, MAX_COUNT) - 1, buffer.base + count - 1)
        break
      case "J":
        eraseDisplay(first)
        break
      case "K":
        eraseLine(first)
        break
      case "X":
        buffer.x = column()
        blank(currentRow(), buffer.x, buffer.x + count)
        break
      case "P":
        deleteChars(count)
        break
      case "@":
        insertChars(count)
        break
      case "L":
        currentRow()
        insertRows(buffer.y, count)
        buffer.x = 0
        break
      case "M":
        currentRow()
        removeRows(buffer.y, count)
        buffer.x = 0
        break
      case "S":
        removeRows(buffer.base, count)
        break
      case "T":
        currentRow()
        insertRows(buffer.base, count)
        break
      case "s":
        save()
        break
      case "u":
        restore()
        break
    }
  }

  const esc = (intermediates: string, final: string) => {
    if (intermediates) return

    switch (final) {
      case "7":
        save()
        break
      case "8":
        restore()
        break
      case "c":
        reset()
        break
      case "D":
        buffer.x = column()
        lineFeed()
        break
      case "E":
        buffer.x = 0
        lineFeed()
        break
      case "M":
        buffer.x = column()
        if (buffer.y > buffer.base) {
          buffer.y--
        } else {
          currentRow()
          insertRows(buffer.base, 1)
        }
        break
    }
  }

  const reset = () => {
    main = buffer = createBuffer()
    style = PLAIN
    link = undefined
    dropped = 0
    view = null
  }

  const tokenizer = createTokenizer({
    text: write,
    control,
    csi,
    esc,
    osc(data) {
      const next = readLink(data, protocols)
      if (next !== null) link = next
    },
  })

  const lines = () => {
    if (!view) {
      const all = buffer.rows.map((row) => (row.snapshot ??= snapshot(row)))
      while (all.at(-1)?.segments.length === 0) all.pop()
      hidden = Math.max(0, all.length - maxLines)
      view = hidden > 0 ? all.slice(hidden) : all
    }
    return view
  }

  return {
    write: tokenizer.write,
    end: tokenizer.end,
    lines,
    get droppedLines() {
      lines()
      return dropped + hidden
    },
    reset,
  }
}

function createBuffer(): Buffer {
  return {
    rows: [],
    base: 0,
    x: 0,
    y: 0,
    saved: { x: 0, y: 0, style: PLAIN },
  }
}

function fill<Value>(length: number, value: Value): Value[] {
  return Array.from({ length }, () => value)
}

function snapshot({ id, chars, styles, links }: Row): Line {
  // Spaces that were only skipped over or erased are not content.
  let length = chars.length
  while (
    length > 0 &&
    chars[length - 1] === " " &&
    styles[length - 1] === PLAIN
  ) {
    length--
  }

  const segments: Segment[] = []
  let text = ""
  let start = 0

  for (let i = 0; i <= length; i++) {
    const style = styles[start] as Style
    const link = links[start]

    if (
      i === length ||
      links[i] !== link ||
      !isSameStyle(styles[i] as Style, style)
    ) {
      if (text) {
        segments.push(
          link === undefined ? { text, style } : { text, style, link }
        )
      }
      text = ""
      start = i
    }

    text += chars[i] ?? ""
  }

  return { id, segments }
}
