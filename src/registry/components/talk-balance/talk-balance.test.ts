import { describe, expect, it } from "vitest"

import { formatDuration, shares } from "./talk-balance"

describe("shares", () => {
  it("always adds up to 100", () => {
    expect(shares([1, 1, 1])).toEqual([34, 33, 33])
    expect(shares([84_000, 102_000, 21_000])).toEqual([41, 49, 10])
  })

  it("gives the leftover points to the largest remainders", () => {
    expect(shares([2, 2, 1])).toEqual([40, 40, 20])
    expect(shares([10, 20, 70])).toEqual([10, 20, 70])
  })

  it("is all zero when there is nothing to share", () => {
    expect(shares([0, 0, 0])).toEqual([0, 0, 0])
  })
})

describe("formatDuration", () => {
  it.each([
    [21_000, "21s"],
    [65_000, "1m 05s"],
    [207_000, "3m 27s"],
  ])("formats %d", (ms, text) => {
    expect(formatDuration(ms)).toBe(text)
  })
})
