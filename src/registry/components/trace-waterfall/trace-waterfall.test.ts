import { describe, expect, it } from "vitest"

import type { TraceSpan } from "./trace-waterfall"
import { flattenSpans, timeTicks, visibleRows } from "./trace-waterfall"

const spans: TraceSpan[] = [
  { id: "b", parentId: "root", name: "second", start: 50, duration: 10 },
  { id: "root", name: "run", start: 0, duration: 100 },
  { id: "a", parentId: "root", name: "first", start: 10, duration: 20 },
  { id: "a1", parentId: "a", name: "nested", start: 12, duration: 5 },
  { id: "lost", parentId: "nowhere", name: "orphan", start: 5, duration: 1 },
]

describe("flattenSpans", () => {
  it("orders depth first, children by start", () => {
    expect(flattenSpans(spans).map((row) => [row.span.id, row.depth])).toEqual([
      ["root", 0],
      ["a", 1],
      ["a1", 2],
      ["b", 1],
      ["lost", 0],
    ])
  })

  it("knows which spans have children", () => {
    const rows = flattenSpans(spans)
    expect(
      rows.filter((row) => row.hasChildren).map((row) => row.span.id)
    ).toEqual(["root", "a"])
  })

  it("survives a cycle", () => {
    const cycle: TraceSpan[] = [
      { id: "x", parentId: "y", name: "x", start: 0 },
      { id: "y", parentId: "x", name: "y", start: 0 },
    ]
    expect(flattenSpans(cycle)).toEqual([])
  })
})

describe("visibleRows", () => {
  it("hides everything under a collapsed span", () => {
    const rows = visibleRows(flattenSpans(spans), new Set(["a"]))
    expect(rows.map((row) => row.span.id)).toEqual(["root", "a", "b", "lost"])
  })
})

describe("timeTicks", () => {
  it("uses round steps", () => {
    expect(timeTicks(6200)).toEqual([0, 2000, 4000, 6000])
    expect(timeTicks(900)).toEqual([0, 200, 400, 600, 800])
    expect(timeTicks(40_000)).toEqual([0, 10_000, 20_000, 30_000, 40_000])
  })
})
