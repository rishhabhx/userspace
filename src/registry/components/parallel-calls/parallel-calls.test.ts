import { describe, expect, it } from "vitest"

import type { ParallelCall } from "./parallel-calls"
import { finishOrder, formatMs, summarizeCalls } from "./parallel-calls"

const calls: ParallelCall[] = [
  { id: "a", name: "a", status: "done", start: 0, end: 1400 },
  { id: "b", name: "b", status: "running", start: 80 },
  { id: "c", name: "c", status: "done", start: 150, end: 900 },
  { id: "d", name: "d", status: "failed", start: 300, end: 500 },
  { id: "e", name: "e", status: "queued" },
]

describe("finishOrder", () => {
  it("ranks the calls that finished, earliest first", () => {
    expect([...finishOrder(calls)]).toEqual([
      ["c", 1],
      ["a", 2],
    ])
  })
})

describe("summarizeCalls", () => {
  it("counts each status", () => {
    expect(summarizeCalls(calls)).toEqual({
      queued: 1,
      running: 1,
      done: 2,
      failed: 1,
      cancelled: 0,
    })
  })
})

describe("formatMs", () => {
  it("formats milliseconds and seconds", () => {
    expect(formatMs(900)).toBe("900ms")
    expect(formatMs(3900)).toBe("3.9s")
  })
})
