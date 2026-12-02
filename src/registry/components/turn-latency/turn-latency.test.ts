import { describe, expect, it } from "vitest"

import type { Turn } from "./turn-latency"
import {
  formatMs,
  percentile,
  stageOrder,
  summarizeTurns,
  turnTotal,
} from "./turn-latency"

const turn = (id: string, ...ms: number[]): Turn => ({
  id,
  stages: ms.map((value, index) => ({ name: `stage ${index}`, ms: value })),
})

describe("turnTotal", () => {
  it("adds up the stages", () => {
    expect(turnTotal(turn("a", 300, 100, 400))).toBe(800)
  })
})

describe("stageOrder", () => {
  it("keeps the order stages first appear in", () => {
    expect(
      stageOrder([
        { id: "a", stages: [{ name: "Model", ms: 1 }] },
        {
          id: "b",
          stages: [
            { name: "Transcription", ms: 1 },
            { name: "Model", ms: 1 },
          ],
        },
      ])
    ).toEqual(["Model", "Transcription"])
  })
})

describe("percentile", () => {
  it("uses the nearest rank", () => {
    const values = [500, 100, 400, 200, 300]
    expect(percentile(values, 0.5)).toBe(300)
    expect(percentile(values, 0.95)).toBe(500)
    expect(percentile(values, 0)).toBe(100)
  })

  it("is zero without values", () => {
    expect(percentile([], 0.5)).toBe(0)
  })
})

describe("summarizeTurns", () => {
  it("counts turns slower than the target", () => {
    expect(
      summarizeTurns(
        [turn("a", 600), turn("b", 800), turn("c", 1200), turn("d", 900)],
        800
      )
    ).toEqual({ median: 800, p95: 1200, over: 2 })
  })
})

describe("formatMs", () => {
  it.each([
    [640, "640ms"],
    [1000, "1.00s"],
    [1240, "1.24s"],
  ])("formats %d", (ms, text) => {
    expect(formatMs(ms)).toBe(text)
  })
})
