import { describe, expect, it } from "vitest"

import { handoffSteps, stepIndex } from "./call-handoff"

describe("handoffSteps", () => {
  it("briefs the person only on a warm handoff", () => {
    expect(handoffSteps("warm")).toEqual([
      "Requested",
      "Ringing",
      "Briefing",
      "Connected",
    ])
    expect(handoffSteps("cold")).toEqual(["Requested", "Ringing", "Connected"])
  })
})

describe("stepIndex", () => {
  it("finds the step for a status", () => {
    expect(stepIndex("briefing", "warm")).toBe(2)
    expect(stepIndex("connected", "warm")).toBe(3)
    expect(stepIndex("connected", "cold")).toBe(2)
  })

  it("keeps a failure on the step it failed at", () => {
    expect(stepIndex("failed", "warm")).toBe(1)
    expect(stepIndex("failed", "warm", "briefing")).toBe(2)
  })
})
