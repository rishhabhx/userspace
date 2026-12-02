import { describe, expect, it } from "vitest"

import { formatMs, parsePartialJson } from "./tool-call-stream"

describe("parsePartialJson", () => {
  it("reads whole JSON as complete", () => {
    expect(parsePartialJson('{"a": 1, "b": [true, null], "c": "x"}')).toEqual({
      value: { a: 1, b: [true, null], c: "x" },
      complete: true,
    })
  })

  it("has nothing before the first value starts", () => {
    expect(parsePartialJson("")).toEqual({ value: undefined, complete: false })
    expect(parsePartialJson("  ")).toEqual({
      value: undefined,
      complete: false,
    })
  })

  it("keeps the part of a string written so far", () => {
    expect(parsePartialJson('{"postcode": "SW9 8')).toEqual({
      value: { postcode: "SW9 8" },
      complete: false,
    })
  })

  it("leaves out a key until its value starts", () => {
    expect(parsePartialJson('{"a": "x", "ord')).toEqual({
      value: { a: "x" },
      complete: false,
    })
    expect(parsePartialJson('{"a": "x", "order":')).toEqual({
      value: { a: "x" },
      complete: false,
    })
  })

  it("leaves out a number that may still grow", () => {
    expect(parsePartialJson('{"amount": 42')).toEqual({
      value: {},
      complete: false,
    })
    expect(parsePartialJson('{"amount": 42,')).toEqual({
      value: { amount: 42 },
      complete: false,
    })
  })

  it("accepts a word once it is spelled out", () => {
    expect(parsePartialJson('{"ok": tru')).toEqual({
      value: {},
      complete: false,
    })
    expect(parsePartialJson('{"ok": true')).toEqual({
      value: { ok: true },
      complete: false,
    })
  })

  it("reads into nested arrays and objects", () => {
    expect(parsePartialJson('{"include": ["tracking", "ite')).toEqual({
      value: { include: ["tracking", "ite"] },
      complete: false,
    })
  })

  it("decodes escapes and waits for a cut-off one", () => {
    expect(parsePartialJson('"a\\nb\\u0041"').value).toBe("a\nbA")
    expect(parsePartialJson('"a\\u00')).toEqual({ value: "a", complete: false })
  })

  it("gives up on text that is not JSON", () => {
    expect(parsePartialJson("{oops}")).toEqual({
      value: undefined,
      complete: false,
    })
  })
})

describe("formatMs", () => {
  it("formats milliseconds and seconds", () => {
    expect(formatMs(412)).toBe("412ms")
    expect(formatMs(2500)).toMatch(/^2\.5/)
  })
})
