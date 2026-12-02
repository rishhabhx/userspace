import { describe, expect, it } from "vitest"

import { countCaptured, statusOf } from "./call-fields"

describe("statusOf", () => {
  it("uses the given status", () => {
    expect(
      statusOf({ id: "a", label: "A", value: "x", status: "unclear" })
    ).toBe("unclear")
  })

  it("falls back to whether there is a value", () => {
    expect(statusOf({ id: "a", label: "A", value: "x" })).toBe("captured")
    expect(statusOf({ id: "a", label: "A" })).toBe("waiting")
    expect(statusOf({ id: "a", label: "A", value: "" })).toBe("waiting")
  })
})

describe("countCaptured", () => {
  it("counts captured and confirmed fields only", () => {
    expect(
      countCaptured([
        { id: "a", label: "A", value: "x" },
        { id: "b", label: "B", value: "y", status: "confirmed" },
        { id: "c", label: "C", value: "z", status: "unclear" },
        { id: "d", label: "D", status: "listening" },
        { id: "e", label: "E" },
      ])
    ).toBe(2)
  })
})
