import { describe, expect, it } from "vitest"

import type { Attempt } from "./retry-trail"
import { formatMs, summarizeAttempts } from "./retry-trail"

describe("summarizeAttempts", () => {
  it("names the attempt that worked and adds up the time", () => {
    const attempts: Attempt[] = [
      { id: "1", target: "a", status: "failed", ms: 2000 },
      { id: "2", target: "a", status: "failed", backoff: 1000, ms: 400 },
      {
        id: "3",
        target: "b",
        fallback: true,
        status: "succeeded",
        backoff: 500,
        ms: 1200,
      },
    ]
    expect(summarizeAttempts(attempts)).toEqual({
      outcome: "succeeded",
      retries: 2,
      fallbacks: 1,
      total: 5100,
      succeededOn: 3,
    })
  })

  it("has given up only when the last attempt failed", () => {
    expect(
      summarizeAttempts([{ id: "1", target: "a", status: "failed", ms: 100 }])
        .outcome
    ).toBe("failed")
    expect(
      summarizeAttempts([
        { id: "1", target: "a", status: "failed", ms: 100 },
        {
          id: "2",
          target: "a",
          status: "waiting",
          backoff: 1000,
          backoffLeft: 400,
        },
      ]).outcome
    ).toBe("pending")
  })

  it("is pending with no attempts yet", () => {
    expect(summarizeAttempts([])).toEqual({
      outcome: "pending",
      retries: 0,
      fallbacks: 0,
      total: 0,
      succeededOn: undefined,
    })
  })
})

describe("formatMs", () => {
  it("formats milliseconds and seconds", () => {
    expect(formatMs(400)).toBe("400ms")
    expect(formatMs(5100)).toBe("5.1s")
  })
})
