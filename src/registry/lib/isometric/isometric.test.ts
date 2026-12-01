import { describe, expect, it } from "vitest"

import { parseBitmap, textBitmap } from "@/registry/lib/pixel-font"

import { createIsometric } from "./isometric"

const segments = (path: string) => path.split("M").length - 1

describe("createIsometric", () => {
  it("draws three faces of a single cell", () => {
    const { cells, topFill, topOutline } = createIsometric(parseBitmap("#"))

    expect(segments(topFill(10))).toBe(1)
    expect(segments(topOutline(10))).toBe(4)
    expect(segments(cells[0].sideFill(10))).toBe(2)
  })

  it("omits the line and the wall between neighbours", () => {
    const { cells, topOutline } = createIsometric(parseBitmap("##"))

    // Two unit squares have eight edges; the shared one counts twice.
    expect(segments(topOutline(10))).toBe(6)
    expect(cells.map((cell) => segments(cell.sideFill(10)))).toEqual([1, 2])
  })

  it("skips cells whose sides are all hidden", () => {
    const { cells } = createIsometric(parseBitmap("##/##"))

    expect(cells.map((cell) => cell.key)).not.toContain("1-0")
    expect(cells).toHaveLength(3)
  })

  it("climbs from the bottom left to the top right", () => {
    const { topFill } = createIsometric(parseBitmap("##"))
    const [first, second] = topFill(0)
      .slice(1)
      .split("M")
      .map((path) => path.split("L")[0].split(" ").map(Number))

    expect(second[0]).toBeGreaterThan(first[0])
    expect(second[1]).toBeLessThan(first[1])
  })

  it("runs a guide through each column, and along both edges", () => {
    const bitmap = textBitmap("userspace")

    expect(segments(createIsometric(bitmap).guides)).toBe(0)
    expect(segments(createIsometric(bitmap, [0, 24]).guides)).toBe(4)
  })

  it("draws far cells first and keeps the same width for any bitmap", () => {
    const text = createIsometric(textBitmap("userspace"))
    const keys = text.cells.map((cell) => cell.key.split("-").map(Number))
    const depths = keys.map(([x, y]) => y - x)

    expect(depths).toEqual(depths.toSorted((a, b) => a - b))
    expect(text.viewWidth).toBe(createIsometric(parseBitmap("#")).viewWidth)
  })
})
