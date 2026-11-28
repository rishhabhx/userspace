import { describe, expect, it } from "vitest"

import { matchesPost } from "./match-post"

const post = { text: "How agents schedule tools", tags: ["agents"] }

describe("matchesPost", () => {
  it("matches every word in any order and case", () => {
    expect(matchesPost(post, { query: "TOOLS agents", tag: null })).toBe(true)
    expect(matchesPost(post, { query: "agents rust", tag: null })).toBe(false)
  })

  it("matches everything with an empty query", () => {
    expect(matchesPost(post, { query: "", tag: null })).toBe(true)
  })

  it("filters by tag", () => {
    expect(matchesPost(post, { query: "", tag: "agents" })).toBe(true)
    expect(matchesPost(post, { query: "", tag: "rust" })).toBe(false)
  })
})
