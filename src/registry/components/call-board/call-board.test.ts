import { describe, expect, it } from "vitest"

import type { OutboundCall } from "./call-board"
import { countGroups, formatClock, groupOf } from "./call-board"

describe("groupOf", () => {
  it.each([
    ["queued", "queued"],
    ["dialing", "active"],
    ["ringing", "active"],
    ["in-call", "active"],
    ["failed", "finished"],
    ["done", "finished"],
  ] as const)("puts %s under %s", (status, group) => {
    expect(groupOf({ status })).toBe(group)
  })

  it("retries voicemail and no answer until the attempts run out", () => {
    expect(groupOf({ status: "voicemail" })).toBe("retry")
    expect(groupOf({ status: "no-answer", attempt: 1, maxAttempts: 2 })).toBe(
      "retry"
    )
    expect(groupOf({ status: "no-answer", attempt: 2, maxAttempts: 2 })).toBe(
      "finished"
    )
  })
})

describe("countGroups", () => {
  it("counts every group", () => {
    const calls: OutboundCall[] = [
      { id: "1", name: "A", status: "queued" },
      { id: "2", name: "B", status: "in-call" },
      { id: "3", name: "C", status: "done" },
      { id: "4", name: "D", status: "voicemail", attempt: 1, maxAttempts: 2 },
    ]
    expect(countGroups(calls)).toEqual({
      queued: 1,
      active: 1,
      finished: 1,
      retry: 1,
    })
  })
})

describe("formatClock", () => {
  it("formats minutes and seconds", () => {
    expect(formatClock(52_000)).toBe("0:52")
    expect(formatClock(184_900)).toBe("3:04")
  })
})
