import { describe, expect, it } from "vitest"

import { formatClock, initials } from "./call-console"

describe("formatClock", () => {
  it.each([
    [0, "0:00"],
    [-500, "0:00"],
    [74_900, "1:14"],
    [3_725_000, "1:02:05"],
  ])("formats %d", (ms, text) => {
    expect(formatClock(ms)).toBe(text)
  })
})

describe("initials", () => {
  it("takes the first letter of the first two words", () => {
    expect(initials("Priya Shah")).toBe("PS")
    expect(initials("  jordan   lee  smith ")).toBe("JL")
    expect(initials("Ava")).toBe("A")
  })
})
