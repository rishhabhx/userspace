import { describe, expect, it } from "vitest"

import { formatTokens, layoutContext } from "./context-meter"

describe("formatTokens", () => {
  it.each([
    [850, "850"],
    [9200, "9.2k"],
    [12_000, "12k"],
    [92_400, "92.4k"],
    [150_000, "150k"],
    [1_000_000, "1M"],
    [1_250_000, "1.25M"],
  ])("formats %d", (tokens, text) => {
    expect(formatTokens(tokens)).toBe(text)
  })
})

describe("layoutContext", () => {
  it("draws parts as shares of the window", () => {
    const layout = layoutContext(
      [
        { label: "a", tokens: 50 },
        { label: "b", tokens: 25 },
      ],
      100
    )

    expect(layout.used).toBe(75)
    expect(layout.free).toBe(25)
    expect(layout.segments).toEqual([
      { offset: 0, width: 50 },
      { offset: 50, width: 25 },
    ])
  })

  it("fits an overflow into the bar", () => {
    const layout = layoutContext(
      [
        { label: "a", tokens: 150 },
        { label: "b", tokens: 50 },
      ],
      100
    )

    expect(layout.scale).toBe(200)
    expect(layout.free).toBe(0)
    expect(layout.segments.map((segment) => segment.width)).toEqual([75, 25])
  })

  it("ignores negative counts", () => {
    expect(layoutContext([{ label: "a", tokens: -5 }], 10).used).toBe(0)
  })
})
