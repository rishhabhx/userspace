import { describe, expect, it } from "vitest"

import { formatDuration } from "./call-outcome"

describe("formatDuration", () => {
  it.each([
    [41_000, "41s"],
    [59_600, "1m 0s"],
    [194_000, "3m 14s"],
  ])("formats %d", (ms, text) => {
    expect(formatDuration(ms)).toBe(text)
  })
})
