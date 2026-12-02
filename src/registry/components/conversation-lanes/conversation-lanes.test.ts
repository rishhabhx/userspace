import { describe, expect, it } from "vitest"

import {
  closeSegments,
  findGaps,
  findOverlaps,
  formatSeconds,
  timeTicks,
} from "./conversation-lanes"

describe("closeSegments", () => {
  it("runs open segments to now and drops ones that have not started", () => {
    expect(
      closeSegments(
        [
          { speaker: "caller", start: 3000 },
          { speaker: "agent", start: 0, end: 2000 },
          { speaker: "agent", start: 9000 },
        ],
        5000
      )
    ).toEqual([
      { speaker: "agent", start: 0, end: 2000, open: false },
      { speaker: "caller", start: 3000, end: 5000, open: true },
    ])
  })
})

describe("findOverlaps", () => {
  it("credits the overlap to whoever started second", () => {
    expect(
      findOverlaps([
        { speaker: "agent", start: 0, end: 4000 },
        { speaker: "caller", start: 3000, end: 6000 },
        { speaker: "agent", start: 5500, end: 7000 },
      ])
    ).toEqual([
      { start: 3000, end: 4000, by: "caller" },
      { start: 5500, end: 6000, by: "agent" },
    ])
  })

  it("ignores segments that only touch", () => {
    expect(
      findOverlaps([
        { speaker: "agent", start: 0, end: 2000 },
        { speaker: "caller", start: 2000, end: 3000 },
      ])
    ).toEqual([])
  })
})

describe("findGaps", () => {
  const segments = [
    { start: 0, end: 2000 },
    { start: 1500, end: 3000 },
    { start: 5000, end: 6000 },
  ]

  it("finds silences at least as long as the threshold", () => {
    expect(findGaps(segments, 1500)).toEqual([{ start: 3000, end: 5000 }])
    expect(findGaps(segments, 2500)).toEqual([])
  })

  it("counts the silence still going on", () => {
    expect(findGaps(segments, 1500, 8000)).toEqual([
      { start: 3000, end: 5000 },
      { start: 6000, end: 8000 },
    ])
  })

  it("finds nothing without speech", () => {
    expect(findGaps([], 1000, 9000)).toEqual([])
  })
})

describe("timeTicks", () => {
  it("fits about six whole-second labels", () => {
    expect(timeTicks(10_000)).toEqual([0, 2000, 4000, 6000, 8000, 10_000])
    expect(timeTicks(32_500)).toEqual([0, 10_000, 20_000, 30_000])
  })
})

describe("formatSeconds", () => {
  it.each([
    [0, "0s"],
    [2000, "2s"],
    [2450, "2.5s"],
    [59_960, "1m 0s"],
    [61_500, "1m 2s"],
    [119_600, "2m 0s"],
  ])("formats %d", (ms, text) => {
    expect(formatSeconds(ms)).toBe(text)
  })
})
