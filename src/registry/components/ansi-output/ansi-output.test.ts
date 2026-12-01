import { describe, expect, it } from "vitest"

import { getChange } from "./ansi-output"

describe("getChange", () => {
  it("writes only what was added", () => {
    expect(getChange("ab", "abcd")).toEqual({ reset: false, chunk: "cd" })
    expect(getChange("", "a")).toEqual({ reset: false, chunk: "a" })
  })

  it("starts over when the text is a different one", () => {
    expect(getChange("ab", "xy")).toEqual({ reset: true, chunk: "xy" })
    expect(getChange("ab", "")).toEqual({ reset: true, chunk: "" })
  })
})
