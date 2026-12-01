import { describe, expect, it } from "vitest"

import { BRAND } from "@/config/site"

import { bitmapPath, bitmapSvg, parseBitmap, textBitmap } from "./pixel-font"

describe("parseBitmap", () => {
  it("collects lit cells with their position", () => {
    expect(parseBitmap("#./.#")).toEqual({
      cells: [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ],
      width: 2,
      height: 2,
    })
  })
})

describe("textBitmap", () => {
  it("crops unused rows so x-height words have no padding", () => {
    expect(textBitmap("o").height).toBe(5)
    expect(textBitmap("l").height).toBe(7)
  })

  it("keeps one empty column between glyphs", () => {
    const { cells, width } = textBitmap("oo")
    expect(width).toBe(11)
    expect(cells.some((cell) => cell.x === 5)).toBe(false)
  })

  it("is case-insensitive", () => {
    expect(textBitmap("AB")).toEqual(textBitmap("ab"))
  })

  it("can set the configured brand name", () => {
    expect(textBitmap(BRAND.name).cells.length).toBeGreaterThan(0)
  })
})

describe("bitmapPath", () => {
  it("draws one closed square per cell", () => {
    expect(bitmapPath(parseBitmap("#.#"), 10, 1)).toBe(
      "M1 1h8v8h-8zM21 1h8v8h-8z"
    )
  })
})

describe("bitmapSvg", () => {
  it("sizes the view box to the bitmap", () => {
    expect(bitmapSvg(parseBitmap("##"))).toContain('viewBox="0 0 20 10"')
  })
})
