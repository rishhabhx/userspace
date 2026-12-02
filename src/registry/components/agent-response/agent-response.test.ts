import { describe, expect, it } from "vitest"

import { formatDuration, searchLabel, thinkingTitle } from "./agent-response"

describe("formatDuration", () => {
  it.each([
    [0, "0ms"],
    [850, "850ms"],
    [1000, "1s"],
    [4240, "4.2s"],
    [12_400, "12s"],
    [60_000, "1m"],
    [65_000, "1m 5s"],
  ])("formats %d", (ms, text) => {
    expect(formatDuration(ms)).toBe(text)
  })
})

describe("thinkingTitle", () => {
  it("names the time spent", () => {
    expect(thinkingTitle(4200)).toBe("Thought for 4.2s")
  })

  it("does not count milliseconds", () => {
    expect(thinkingTitle(300)).toBe("Thought for a moment")
  })

  it("works without a duration", () => {
    expect(thinkingTitle()).toBe("Thought")
  })
})

describe("searchLabel", () => {
  it("has a label for the web", () => {
    expect(searchLabel("web", true)).toBe("Searching the web")
    expect(searchLabel("web", false)).toBe("Searched the web")
  })

  it("names any other source", () => {
    expect(searchLabel("files", false)).toBe("Searched files")
    expect(searchLabel("the wiki", true)).toBe("Searching the wiki")
  })
})
