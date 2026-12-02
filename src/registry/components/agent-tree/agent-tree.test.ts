import { describe, expect, it } from "vitest"

import type { AgentNode } from "./agent-tree"
import { countStatuses, formatTokens } from "./agent-tree"

const root: AgentNode = {
  id: "lead",
  name: "lead",
  status: "running",
  children: [
    { id: "a", name: "a", status: "done" },
    {
      id: "b",
      name: "b",
      status: "running",
      children: [{ id: "b1", name: "b1", status: "failed" }],
    },
    { id: "c", name: "c", status: "queued" },
  ],
}

describe("countStatuses", () => {
  it("counts every agent in the tree", () => {
    expect(countStatuses(root)).toEqual({
      total: 5,
      queued: 1,
      running: 2,
      done: 1,
      failed: 1,
      cancelled: 0,
    })
  })
})

describe("formatTokens", () => {
  it.each([
    [640, "640"],
    [1000, "1k"],
    [12_345, "12.3k"],
    [180_400, "180k"],
  ])("formats %d", (tokens, text) => {
    expect(formatTokens(tokens)).toBe(text)
  })
})
