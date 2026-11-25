import { describe, expect, it } from "vitest"

import type { TerminalFrame, TerminalLine } from "./terminal"
import { getCommands, nextFrame, visibleCharacters } from "./terminal"

const lines: TerminalLine[] = [
  { kind: "command", text: "ls" },
  { kind: "output", text: "a\nb" },
  { kind: "command", text: "cd a" },
]

describe("getCommands", () => {
  it("keeps commands only", () => {
    expect(getCommands(lines)).toBe("ls\ncd a")
  })

  it("is empty without commands", () => {
    expect(getCommands([{ kind: "output", text: "x" }])).toBe("")
  })
})

describe("nextFrame", () => {
  it("types commands and prints output at once", () => {
    const frames: TerminalFrame[] = [{ line: 0, char: 0 }]
    for (let i = 0; i < 4; i++) {
      frames.push(nextFrame(frames[i], lines))
    }

    expect(frames.slice(1)).toEqual([
      { line: 0, char: 1 },
      { line: 0, char: 2 },
      { line: 1, char: 0 },
      { line: 2, char: 0 },
    ])
  })
})

describe("visibleCharacters", () => {
  it("shows everything without a replay", () => {
    expect(visibleCharacters(lines[1], 1, null)).toBe(3)
  })

  it("hides what has not been reached", () => {
    const frame = { line: 0, char: 1 }
    expect(visibleCharacters(lines[0], 0, frame)).toBe(1)
    expect(visibleCharacters(lines[1], 1, frame)).toBe(-1)
  })

  it("keeps what has already been printed", () => {
    expect(visibleCharacters(lines[0], 0, { line: 2, char: 0 })).toBe(2)
  })
})
