import { describe, expect, it } from "vitest"

import { formatSeconds, formatTimestamp } from "./live-transcript"

describe("formatTimestamp", () => {
  it.each([
    [0, "0:00"],
    [9_900, "0:09"],
    [75_000, "1:15"],
  ])("formats %d", (ms, text) => {
    expect(formatTimestamp(ms)).toBe(text)
  })
})

describe("formatSeconds", () => {
  it.each([
    [2_500, "2.5s"],
    [9_960, "10s"],
    [14_400, "14s"],
  ])("formats %d", (ms, text) => {
    expect(formatSeconds(ms)).toBe(text)
  })
})
