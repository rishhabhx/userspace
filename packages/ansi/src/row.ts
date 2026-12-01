import type { Segment } from "./parser.ts"
import { isSameStyle, PLAIN, type Style } from "./style.ts"
import { clusters, clusterWidth, isNarrow } from "./width.ts"

/** A line as shown. It is replaced, never changed, so it can be memoized. */
export type Line = {
  /** Stays the same while the line is updated, and is never reused. */
  readonly id: number
  readonly segments: readonly Segment[]
}

type Link = string | undefined

type Run = { text: string; style: Style; link: Link }

/**
 * One entry per column. A wide character is followed by empty strings.
 * Styles and links are only stored where there are any.
 */
type Cells = { chars: string[]; styles: Style[] | null; links: Link[] | null }

/**
 * A line of the screen. Most lines are only ever added to, so text is kept in
 * runs, which cost no more than the text itself. Cells are only made once
 * something in the middle changes.
 */
export class Row {
  readonly id: number
  width = 0
  #runs: Run[] = []
  #cells: Cells | null = null
  #line: Line | null = null

  constructor(id: number) {
    this.id = id
  }

  /** Writes narrow text, or a single character of any width. */
  write(x: number, text: string, width: number, style: Style, link: Link) {
    this.#line = null

    if (!this.#cells && x >= this.width) {
      if (x > this.width)
        this.#append(" ".repeat(x - this.width), PLAIN, undefined)
      this.#append(text, style, link)
      this.width = x + width
      return
    }

    const cells = this.#toCells()
    this.#pad(cells, x)
    this.#split(cells, x)
    this.#split(cells, x + width)

    if (isNarrow(text)) {
      for (let i = 0; i < text.length; i++) {
        this.#set(cells, x + i, text[i] as string, style, link)
      }
    } else {
      this.#setWide(cells, x, text, width, style, link)
    }

    this.width = cells.chars.length
  }

  /** Adds to the character that ends at `x`, which may make it wider. */
  join(x: number, width: number, text: string, grow: number) {
    this.#line = null

    if (!this.#cells && x === this.width) {
      const run = this.#runs.at(-1)
      if (run) run.text += text
      this.width += grow
      return
    }

    const cells = this.#toCells()
    const start = x - width
    const style = cells.styles?.[start] ?? PLAIN
    const link = cells.links?.[start]

    if (grow) {
      this.#pad(cells, x)
      this.#split(cells, x + grow)
      for (let i = 0; i < grow; i++) this.#set(cells, x + i, "", style, link)
    }
    cells.chars[start] += text
    this.width = cells.chars.length
  }

  blank(from: number, to: number) {
    const end = Math.min(to, this.width)
    if (from >= end) return

    this.#line = null
    const cells = this.#toCells()
    this.#split(cells, from)
    this.#split(cells, end)
    for (let i = from; i < end; i++) this.#set(cells, i, " ", PLAIN, undefined)
  }

  truncate(length: number) {
    if (length >= this.width) return
    this.#line = null

    if (length === 0) {
      this.#runs = []
      this.#cells = null
    } else {
      const { chars, styles, links } = this.#toCells()
      this.#split(this.#toCells(), length)
      chars.length = length
      if (styles) styles.length = length
      if (links) links.length = length
    }
    this.width = length
  }

  remove(x: number, count: number) {
    if (x >= this.width) return

    this.#line = null
    const cells = this.#toCells()
    this.#split(cells, x)
    this.#split(cells, x + count)
    cells.chars.splice(x, count)
    cells.styles?.splice(x, count)
    cells.links?.splice(x, count)
    this.width = cells.chars.length
  }

  insert(x: number, count: number, limit: number) {
    // Everything after the cursor would be pushed off the line.
    if (x + count >= limit) return this.truncate(x)
    if (x >= this.width || count <= 0) return

    this.#line = null
    const cells = this.#toCells()
    this.#split(cells, x)
    cells.chars.splice(x, 0, ...fill(count, " "))
    cells.styles?.splice(x, 0, ...fill(count, PLAIN))
    cells.links?.splice(x, 0, ...fill(count, undefined))
    this.width = cells.chars.length
    this.truncate(limit)
  }

  line(): Line {
    return (this.#line ??= { id: this.id, segments: this.#segments() })
  }

  /** Keeps the line as it is now and lets go of everything needed to change it. */
  freeze() {
    this.line()
    this.#runs = []
    this.#cells = null
  }

  #append(text: string, style: Style, link: Link) {
    const last = this.#runs.at(-1)

    if (last && last.link === link && isSameStyle(last.style, style)) {
      last.text += text
    } else {
      this.#runs.push({ text, style, link })
    }
  }

  #toCells(): Cells {
    if (this.#cells) return this.#cells

    const cells: Cells = { chars: [], styles: null, links: null }
    this.#cells = cells

    for (const { text, style, link } of this.#runs) {
      for (const cluster of clusters(text)) {
        const width = clusterWidth(cluster)
        const end = cells.chars.length

        if (width === 0) {
          let target = end - 1
          while (target > 0 && cells.chars[target] === "") target--
          if (target >= 0) cells.chars[target] += cluster
          continue
        }

        this.#setWide(cells, end, cluster, width, style, link)
      }
    }

    this.#runs = []
    this.width = cells.chars.length
    return cells
  }

  #pad(cells: Cells, length: number) {
    for (let i = cells.chars.length; i < length; i++) {
      this.#set(cells, i, " ", PLAIN, undefined)
    }
  }

  #setWide(
    cells: Cells,
    index: number,
    char: string,
    width: number,
    style: Style,
    link: Link
  ) {
    this.#set(cells, index, char, style, link)
    for (let i = 1; i < width; i++) this.#set(cells, index + i, "", style, link)
  }

  #set(cells: Cells, index: number, char: string, style: Style, link: Link) {
    cells.chars[index] = char

    if (cells.styles) cells.styles[index] = style
    else if (style !== PLAIN) {
      cells.styles = fill(Math.max(cells.chars.length, index + 1), PLAIN)
      cells.styles[index] = style
    }

    if (cells.links) cells.links[index] = link
    else if (link !== undefined) {
      cells.links = fill<Link>(
        Math.max(cells.chars.length, index + 1),
        undefined
      )
      cells.links[index] = link
    }
  }

  /** Part of a wide character is not a character, so it all becomes spaces. */
  #split({ chars }: Cells, index: number) {
    if (index <= 0 || index >= chars.length || chars[index] !== "") return

    let start = index
    while (start > 0 && chars[start] === "") start--
    let end = index
    while (end < chars.length && chars[end] === "") end++

    for (let i = start; i < end; i++) chars[i] = " "
  }

  #segments(): Segment[] {
    const segments = this.#cells
      ? cellSegments(this.#cells)
      : this.#runs.map(toSegment)

    // Plain spaces at the end were only skipped over or erased.
    for (let last = segments.at(-1); last; last = segments.at(-1)) {
      if (last.style !== PLAIN || last.link !== undefined) break

      const text = trimSpaces(last.text)
      if (text) {
        segments[segments.length - 1] = { ...last, text }
        break
      }
      segments.pop()
    }

    return segments
  }
}

function toSegment({ text, style, link }: Run): Segment {
  return link === undefined ? { text, style } : { text, style, link }
}

function cellSegments({ chars, styles, links }: Cells): Segment[] {
  const segments: Segment[] = []
  let start = 0

  for (let i = 1; i <= chars.length; i++) {
    const style = styles?.[start] ?? PLAIN
    const link = links?.[start]

    if (
      i === chars.length ||
      links?.[i] !== link ||
      !isSameStyle(styles?.[i] ?? PLAIN, style)
    ) {
      segments.push(
        toSegment({ text: chars.slice(start, i).join(""), style, link })
      )
      start = i
    }
  }

  return segments
}

/** Like `trimEnd`, but only for spaces, and fast for long lines. */
function trimSpaces(text: string) {
  let end = text.length
  while (end > 0 && text.charCodeAt(end - 1) === 0x20) end--
  return text.slice(0, end)
}

function fill<Value>(length: number, value: Value): Value[] {
  return Array.from({ length }, () => value)
}
