/**
 * A 5x7 dot-matrix alphabet: letters, digits, dash and period. Each glyph is
 * seven rows; `#` is a lit cell.
 */
const GLYPHS: Record<string, string> = {
  a: "...../...../.###./....#/.####/#...#/.####",
  b: "#..../#..../#.##./##..#/#...#/#...#/####.",
  c: "...../...../.###./#..../#..../#...#/.###.",
  d: "....#/....#/.##.#/#..##/#...#/#...#/.####",
  e: "...../...../.###./#...#/#####/#..../.###.",
  f: "..##./.#..#/.#.../###../.#.../.#.../.#...",
  g: "...../.####/#...#/#...#/.####/....#/.###.",
  h: "#..../#..../#.##./##..#/#...#/#...#/#...#",
  i: "..#../...../.##../..#../..#../..#../.###.",
  j: "...#./...../..##./...#./...#./#..#./.##..",
  k: "#..../#..../#..#./#.#../##.../#.#../#..#.",
  l: ".##../..#../..#../..#../..#../..#../.###.",
  m: "...../...../##.#./#.#.#/#.#.#/#...#/#...#",
  n: "...../...../#.##./##..#/#...#/#...#/#...#",
  o: "...../...../.###./#...#/#...#/#...#/.###.",
  p: "...../...../####./#...#/####./#..../#....",
  q: "...../...../.##.#/#..##/.####/....#/....#",
  r: "...../...../#.##./##..#/#..../#..../#....",
  s: "...../...../.####/#..../.###./....#/####.",
  t: ".#.../.#.../###../.#.../.#.../.#..#/..##.",
  u: "...../...../#...#/#...#/#...#/#..##/.##.#",
  v: "...../...../#...#/#...#/#...#/.#.#./..#..",
  w: "...../...../#...#/#...#/#.#.#/#.#.#/.#.#.",
  x: "...../...../#...#/.#.#./..#../.#.#./#...#",
  y: "...../...../#...#/#...#/.####/....#/.###.",
  z: "...../...../#####/...#./..#../.#.../#####",
  "0": ".###./#...#/#..##/#.#.#/##..#/#...#/.###.",
  "1": "..#../.##../..#../..#../..#../..#../.###.",
  "2": ".###./#...#/....#/...#./..#../.#.../#####",
  "3": "#####/...#./..#../...#./....#/#...#/.###.",
  "4": "...#./..##./.#.#./#..#./#####/...#./...#.",
  "5": "#####/#..../####./....#/....#/#...#/.###.",
  "6": "..##./.#.../#..../####./#...#/#...#/.###.",
  "7": "#####/....#/...#./..#../.#.../.#.../.#...",
  "8": ".###./#...#/#...#/.###./#...#/#...#/.###.",
  "9": ".###./#...#/#...#/.####/....#/...#./.##..",
  "-": "...../...../...../#####/...../...../.....",
  ".": "...../...../...../...../...../.##../.##..",
  " ": "...../...../...../...../...../...../.....",
}

export type Cell = { x: number; y: number }

export type Bitmap = { cells: Cell[]; width: number; height: number }

/** Parses `/`-separated rows of `#` and `.` into lit cells. */
export function parseBitmap(rows: string): Bitmap {
  const lines = rows.split("/")

  return {
    cells: lines.flatMap((line, y) =>
      [...line].flatMap((char, x) => (char === "#" ? [{ x, y }] : []))
    ),
    width: Math.max(...lines.map((line) => line.length)),
    height: lines.length,
  }
}

const GLYPH_WIDTH = 5
const TRACKING = 1

/** The column where the glyph at `index` starts. */
export const glyphColumn = (index: number) => index * (GLYPH_WIDTH + TRACKING)

/** Sets `text` on the pixel grid, cropped to the rows it uses. */
export function textBitmap(text: string): Bitmap {
  const cells = [...text.toLowerCase()].flatMap((char, index) =>
    parseBitmap(GLYPHS[char] ?? GLYPHS["-"]).cells.map((cell) => ({
      x: cell.x + glyphColumn(index),
      y: cell.y,
    }))
  )

  const top = Math.min(...cells.map((cell) => cell.y))
  const bottom = Math.max(...cells.map((cell) => cell.y))

  return {
    cells: cells.map((cell) => ({ x: cell.x, y: cell.y - top })),
    width: text.length * (GLYPH_WIDTH + TRACKING) - TRACKING,
    height: bottom - top + 1,
  }
}

/** One closed square per lit cell. */
export function bitmapPath({ cells }: Bitmap, size: number, inset = 0) {
  const side = size - inset * 2

  return cells
    .map(
      ({ x, y }) =>
        `M${x * size + inset} ${y * size + inset}h${side}v${side}h-${side}z`
    )
    .join("")
}

const SVG_CELL = 10

/** A standalone SVG document, for downloads and the clipboard. */
export function bitmapSvg(bitmap: Bitmap, inset = 0) {
  const width = bitmap.width * SVG_CELL
  const height = bitmap.height * SVG_CELL

  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 ${width} ${height}"><path fill="currentColor" d="${bitmapPath(bitmap, SVG_CELL, inset)}"/></svg>`
}
