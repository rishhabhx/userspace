import { describe, expect, it } from "vitest"

import { parseInput } from "./tool-approval"

describe("parseInput", () => {
  it("reads a JSON object", () => {
    expect(parseInput('{ "order": "481277", "amount": 42.5 }')).toEqual({
      ok: true,
      value: { order: "481277", amount: 42.5 },
    })
  })

  it.each(["[1, 2]", "42", '"text"', "null"])(
    "refuses %s, which is not an object",
    (text) => {
      expect(parseInput(text)).toEqual({
        ok: false,
        error: "The input must be a JSON object.",
      })
    }
  )

  it("explains invalid JSON", () => {
    const parsed = parseInput('{ "order": }')
    expect(parsed.ok).toBe(false)
    expect(!parsed.ok && parsed.error).toMatch(/^Not valid JSON: /)
  })
})
