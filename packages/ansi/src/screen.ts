import { readLink, SAFE_PROTOCOLS } from "./link.ts"
import type { ParserOptions } from "./parser.ts"
import { Row, type Line } from "./row.ts"
import { createSgr, PLAIN, type Style } from "./style.ts"
import { createTokenizer, type Csi } from "./tokenizer.ts"
import { clusters, clusterWidth, isNarrow, join, mayJoin } from "./width.ts"

export type ScreenOptions = ParserOptions & {
  /** Wraps lines at this width. Set it to the width of the PTY, if there is one. */
  columns?: number
  /** Height of the part that can still change. Match the PTY. Defaults to 24. */
  rows?: number
  /** Keeps only this many lines, dropping the oldest. Unlimited by default. */
  maxLines?: number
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
  saved: { x: number; y: number; style: Style }
  /** First and last row of the scroll region, counted from `base`. */
  top: number
  bottom: number
  /** Tab stops, or null for one every eight columns. */
  tabs: Set<number> | null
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
  /** Where cursor movement stops on lines that never wrap. */
  const limit = Math.min(columns, MAX_COUNT)
  const applySgr = createSgr()

  let nextId = 0
  let main = createBuffer(height)
  let buffer = main
  /** The cursor saved on the alternate screen, which outlives it. */
  let alternateSaved = main.saved
  let style: Style = PLAIN
  let link: string | undefined
  /** The character before the cursor, which the next chunk may still extend. */
  let previous: { text: string; width: number } | null = null
  let dropped = 0
  let view: readonly Line[] | null = null
  /** Lines that still exist, but are over the limit. */
  let hidden = 0

  const createRow = () => new Row(nextId++)

  const lastRow = () => buffer.base + height - 1

  /** The last column, where movement stops. */
  const column = () => Math.min(buffer.x, columns - 1)

  /** The row at an index, about to be changed. */
  const rowAt = (index: number): Row => {
    while (buffer.rows.length <= index) buffer.rows.push(createRow())
    view = null
    return buffer.rows[index] as Row
  }

  const currentRow = () => rowAt(buffer.y)

  const regionTop = () => buffer.base + buffer.top

  const regionBottom = () => buffer.base + buffer.bottom

  /** Moves lines up within the region, starting at a row. */
  const scrollUp = (from: number, count: number) => {
    const end = regionBottom()
    const amount = Math.min(count, end - from + 1)
    rowAt(end)
    buffer.rows.splice(from, amount)
    buffer.rows.splice(
      end - amount + 1,
      0,
      ...Array.from({ length: amount }, createRow)
    )
  }

  /** Moves lines down within the region, starting at a row. */
  const scrollDown = (from: number, count: number) => {
    const end = regionBottom()
    const amount = Math.min(count, end - from + 1)
    rowAt(end)
    buffer.rows.splice(end - amount + 1, amount)
    buffer.rows.splice(from, 0, ...Array.from({ length: amount }, createRow))
  }

  const lineFeed = () => {
    currentRow()

    if (buffer.y === regionBottom()) {
      if (buffer.top === 0 && buffer === main) {
        // Lines that leave at the very top are kept.
        rowAt(buffer.y)
        buffer.rows.splice(buffer.y + 1, 0, createRow())
        buffer.base++
        buffer.y++
        trim()
      } else {
        scrollUp(regionTop(), 1)
      }
    } else if (buffer.y < lastRow()) {
      buffer.y++
    }

    currentRow()
  }

  const trim = () => {
    buffer.rows[buffer.base - 1]?.freeze()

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

  const wrap = () => {
    // A wide character that does not fit leaves its column empty.
    currentRow().truncate(buffer.x)
    buffer.x = 0
    lineFeed()
  }

  const writeNarrow = (text: string) => {
    let rest = text

    while (rest) {
      if (buffer.x >= columns) wrap()

      const part = rest.slice(0, columns - buffer.x)
      currentRow().write(buffer.x, part, part.length, style, link)
      buffer.x += part.length
      rest = rest.slice(part.length)
    }

    previous = { text: text.slice(-1), width: 1 }
  }

  const writeCluster = (text: string) => {
    const whole = previous && join(previous.text, text)

    if (previous && whole !== null) {
      const added = whole.slice(previous.text.length)
      const room = columns - buffer.x
      const grow = Math.min(clusterWidth(whole) - previous.width, room)
      const extra = Math.max(0, grow)

      if (added) currentRow().join(buffer.x, previous.width, added, extra)
      buffer.x += extra
      previous = { text: whole, width: previous.width + extra }
      return
    }

    const width = clusterWidth(text)

    // A mark without anything to mark.
    if (width === 0) return

    if (buffer.x + width > columns && buffer.x > 0) wrap()

    currentRow().write(buffer.x, text, width, style, link)
    buffer.x += width
    previous = { text, width }
  }

  const write = (text: string) => {
    if (isNarrow(text) && !(previous && mayJoin(previous.text))) {
      writeNarrow(text)
      return
    }

    for (const cluster of clusters(text)) {
      writeCluster(cluster)
    }
  }

  const nextTab = (x: number) => {
    if (!buffer.tabs)
      return Math.min((Math.floor(x / TAB) + 1) * TAB, limit - 1)
    for (let i = x + 1; i < limit; i++) if (buffer.tabs.has(i)) return i
    return limit - 1
  }

  const previousTab = (x: number) => {
    if (!buffer.tabs) return Math.max(0, Math.ceil(x / TAB) - 1) * TAB
    for (let i = x - 1; i > 0; i--) if (buffer.tabs.has(i)) return i
    return 0
  }

  const ownTabs = () => {
    if (!buffer.tabs) {
      buffer.tabs = new Set()
      for (let i = 0; i < limit; i += TAB) buffer.tabs.add(i)
    }
    return buffer.tabs
  }

  const control = (code: number) => {
    previous = null

    switch (code) {
      case 0x08:
        buffer.x = Math.max(0, column() - 1)
        break
      case 0x09:
        // Tabs reach further than other movement, as they cost a byte each.
        if (buffer.x < columns) {
          buffer.x =
            buffer.x >= limit - 1 && columns > limit
              ? buffer.x + TAB - (buffer.x % TAB)
              : nextTab(buffer.x)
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
      case 0x84:
        lineFeed()
        break
      case 0x88:
        ownTabs().add(buffer.x)
        break
    }
  }

  const moveTo = (x: number, y: number) => {
    buffer.x = Math.max(0, Math.min(x, limit - 1))
    buffer.y = Math.max(buffer.base, Math.min(y, lastRow()))
  }

  /** Moves up or down, stopping at the edge of the region when inside it. */
  const moveBy = (x: number, rows: number) => {
    const { y } = buffer
    const first = y >= regionTop() ? regionTop() : buffer.base
    const last = y <= regionBottom() ? regionBottom() : lastRow()
    moveTo(x, Math.max(first, Math.min(y + rows, last)))
  }

  const eraseLine = (mode: number) => {
    const row = currentRow()
    if (mode === 0) row.truncate(buffer.x)
    else if (mode === 1) row.blank(0, buffer.x + 1)
    else if (mode === 2) row.truncate(0)
  }

  const clearRows = (from: number, to: number) => {
    for (let i = from; i < Math.min(to, buffer.rows.length); i++) {
      rowAt(i).truncate(0)
    }
  }

  const eraseDisplay = (mode: number) => {
    view = null

    if (mode === 0) {
      eraseLine(0)
      buffer.rows.length = Math.min(buffer.rows.length, buffer.y + 1)
    } else if (mode === 1) {
      clearRows(buffer.base, buffer.y)
      eraseLine(1)
    } else if (mode === 2) {
      clearRows(buffer.base, lastRow() + 1)
    } else if (mode === 3) {
      buffer.rows.splice(0, buffer.base)
      buffer.y -= buffer.base
      buffer.saved.y -= buffer.base
      buffer.base = 0
    }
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

    const { x, y, base, saved } = buffer

    if (on) {
      buffer = createBuffer(height)
      buffer.saved = alternateSaved
    } else {
      buffer = main
      alternateSaved = saved
    }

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

  const setRegion = (first: number, last: number) => {
    const bottom = last === 0 || last > height ? height : last
    const top = first || 1

    if (bottom > top) {
      buffer.top = top - 1
      buffer.bottom = bottom - 1
      moveTo(0, buffer.base)
    }
  }

  const isInRegion = () => buffer.y >= regionTop() && buffer.y <= regionBottom()

  const csi = ({ prefix, params, intermediates, final }: Csi) => {
    if (final === "m" && !prefix && !intermediates) {
      style = applySgr(style, params)
      return
    }

    previous = null
    if (intermediates) return

    if (prefix) {
      if (prefix === "?" && (final === "h" || final === "l")) {
        for (const mode of params.split(";")) setMode(mode, final === "h")
      }
      return
    }

    const [first = 0, second = 0] = params
      .split(";")
      .map((value) => Number.parseInt(value, 10) || 0)
    const count = Math.min(first || 1, MAX_COUNT)

    switch (final) {
      case "A":
        moveBy(column(), -count)
        break
      case "B":
        moveBy(column(), count)
        break
      case "C":
      case "a":
        moveTo(column() + count, buffer.y)
        break
      case "D":
        moveTo(column() - count, buffer.y)
        break
      case "E":
        moveBy(0, count)
        break
      case "F":
        moveBy(0, -count)
        break
      case "G":
      case "`":
        moveTo(count - 1, buffer.y)
        break
      case "d":
        moveTo(column(), buffer.base + count - 1)
        break
      case "e":
        moveTo(column(), buffer.y + count)
        break
      case "H":
      case "f":
        moveTo(Math.min(second || 1, MAX_COUNT) - 1, buffer.base + count - 1)
        break
      case "I":
        for (let i = 0; i < count && buffer.x < limit - 1; i++) {
          buffer.x = nextTab(buffer.x)
        }
        break
      case "Z":
        if (buffer.x >= columns) break
        for (let i = 0; i < count && buffer.x > 0; i++) {
          buffer.x = previousTab(buffer.x)
        }
        break
      case "g":
        if (first === 0) ownTabs().delete(buffer.x)
        else if (first === 3) buffer.tabs = new Set()
        break
      case "J":
        eraseDisplay(first)
        break
      case "K":
        eraseLine(first)
        break
      case "X":
        buffer.x = column()
        currentRow().blank(buffer.x, buffer.x + count)
        break
      case "P":
        buffer.x = column()
        currentRow().remove(buffer.x, count)
        break
      case "@":
        buffer.x = column()
        currentRow().insert(buffer.x, count, limit)
        break
      case "L":
        if (isInRegion()) {
          scrollDown(buffer.y, count)
          buffer.x = 0
        }
        break
      case "M":
        if (isInRegion()) {
          scrollUp(buffer.y, count)
          buffer.x = 0
        }
        break
      case "S":
        scrollUp(regionTop(), count)
        break
      case "T":
        scrollDown(regionTop(), count)
        break
      case "r":
        setRegion(first, second)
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
    previous = null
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
      case "H":
        ownTabs().add(buffer.x)
        break
      case "M":
        buffer.x = column()
        if (buffer.y === regionTop()) scrollDown(buffer.y, 1)
        else if (buffer.y > buffer.base) buffer.y--
        break
    }
  }

  const reset = () => {
    main = buffer = createBuffer(height)
    alternateSaved = main.saved
    style = PLAIN
    link = undefined
    previous = null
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
      const all = buffer.rows.map((row) => row.line())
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

function createBuffer(height: number): Buffer {
  return {
    rows: [],
    base: 0,
    x: 0,
    y: 0,
    saved: { x: 0, y: 0, style: PLAIN },
    top: 0,
    bottom: height - 1,
    tabs: null,
  }
}
