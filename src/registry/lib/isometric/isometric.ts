import type { Bitmap, Cell } from "@/registry/lib/pixel-font"

const degrees = (value: number) => (value * Math.PI) / 180

/**
 * Rows climb gently and columns fall steeply, so a long word stays low without
 * its letters getting smaller.
 */
const ROW = { cos: Math.cos(degrees(15)), sin: Math.sin(degrees(15)) }
const COLUMN = { cos: Math.cos(degrees(42)), sin: Math.sin(degrees(42)) }

/** Drawn at this size, so strokes and hatch keep their weight for any bitmap. */
const VIEW_WIDTH = 560
const PADDING = 1

/** Block height in cells. Small cells need low blocks to stay readable. */
const depthInCells = (unit: number) => (unit > 24 ? 0.8 : 0.7)

type Path = (z: number) => string

export type CellPaths = {
  key: string
  /** The faces towards the viewer that no neighbour hides. */
  sideFill: Path
  /** Their visible edges; a run of cells reads as one wall. */
  sideEdges: Path
}

/**
 * Projects a bitmap so its rows climb from the bottom left to the top right.
 * The viewer sees the left and the bottom face of every block.
 */
export function createIsometric(
  { cells, width, height }: Bitmap,
  /** Columns to run a guide line through. */
  guideColumns: number[] = []
) {
  const unit =
    (VIEW_WIDTH - PADDING * 2) / (width * ROW.cos + height * COLUMN.cos)
  const depth = unit * depthInCells(unit)

  const offsetY = width * unit * ROW.sin + depth + PADDING
  const viewHeight = Math.ceil(
    (width * ROW.sin + height * COLUMN.sin) * unit + depth + PADDING * 2
  )

  const lit = new Set(cells.map(({ x, y }) => `${x},${y}`))
  const isLit = (x: number, y: number) => lit.has(`${x},${y}`)

  /** A point on the plane, `z` above the ground. */
  const point = (x: number, y: number, z: number) =>
    `${((x * ROW.cos + y * COLUMN.cos) * unit + PADDING).toFixed(2)} ${(
      (y * COLUMN.sin - x * ROW.sin) * unit +
      offsetY -
      z
    ).toFixed(2)}`

  const polygon = (...points: string[]) => `M${points.join("L")}Z`
  const line = (from: string, to: string) => `M${from}L${to}`

  // Long enough to leave the page on both sides; the header clips them.
  const far = 2000 / unit
  const guides = [
    ...guideColumns.map((x) => line(point(x, -far, 0), point(x, far, 0))),
    ...(guideColumns.length > 0
      ? [0, height].map((y) => line(point(-far, y, 0), point(far, y, 0)))
      : []),
  ].join("")

  const topFill: Path = (z) =>
    cells
      .map(({ x, y }) =>
        polygon(
          point(x, y, z),
          point(x + 1, y, z),
          point(x + 1, y + 1, z),
          point(x, y + 1, z)
        )
      )
      .join("")

  /** Only the outside of the shape, without the lines between its cells. */
  const topOutline: Path = (z) =>
    cells
      .map(({ x, y }) =>
        [
          !isLit(x, y - 1) && line(point(x, y, z), point(x + 1, y, z)),
          !isLit(x + 1, y) && line(point(x + 1, y, z), point(x + 1, y + 1, z)),
          !isLit(x, y + 1) && line(point(x, y + 1, z), point(x + 1, y + 1, z)),
          !isLit(x - 1, y) && line(point(x, y, z), point(x, y + 1, z)),
        ]
          .filter(Boolean)
          .join("")
      )
      .join("")

  const hasLeft = (x: number, y: number) => isLit(x, y) && !isLit(x - 1, y)
  const hasBottom = (x: number, y: number) => isLit(x, y) && !isLit(x, y + 1)

  const sides = ({ x, y }: Cell): CellPaths => {
    const wall = (x1: number, y1: number, x2: number, y2: number, z: number) =>
      polygon(
        point(x1, y1, z),
        point(x2, y2, z),
        point(x2, y2, 0),
        point(x1, y1, 0)
      )
    const corner = (cx: number, cy: number, z: number) =>
      line(point(cx, cy, z), point(cx, cy, 0))

    return {
      key: `${x}-${y}`,
      sideFill: (z) =>
        [
          hasLeft(x, y) && wall(x, y, x, y + 1, z),
          hasBottom(x, y) && wall(x, y + 1, x + 1, y + 1, z),
        ]
          .filter(Boolean)
          .join(""),
      sideEdges: (z) =>
        [
          hasLeft(x, y) && line(point(x, y, 0), point(x, y + 1, 0)),
          hasLeft(x, y) && !hasLeft(x, y - 1) && corner(x, y, z),
          hasLeft(x, y) && !hasLeft(x, y + 1) && corner(x, y + 1, z),
          hasBottom(x, y) && line(point(x, y + 1, 0), point(x + 1, y + 1, 0)),
          hasBottom(x, y) && !hasBottom(x - 1, y) && corner(x, y + 1, z),
          hasBottom(x, y) && !hasBottom(x + 1, y) && corner(x + 1, y + 1, z),
        ]
          .filter(Boolean)
          .join(""),
    }
  }

  return {
    viewWidth: VIEW_WIDTH,
    viewHeight,
    depth,
    guides,
    topFill,
    topOutline,
    // Painter's order: cells further from the viewer are drawn first. A cell
    // without a visible side needs no paths.
    cells: cells
      .filter(({ x, y }) => hasLeft(x, y) || hasBottom(x, y))
      .toSorted((a, b) => a.y - a.x - (b.y - b.x))
      .map(sides),
  }
}
