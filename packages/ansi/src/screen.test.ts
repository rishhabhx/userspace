import { describe, expect, it } from "vitest"

import { createScreen, type ScreenOptions } from "./index.ts"

const ESC = "\x1b"

function render(output: string, options?: ScreenOptions) {
  const screen = createScreen(options)
  screen.write(output)
  screen.end()
  return screen
    .lines()
    .map((line) => line.segments.map(({ text }) => text).join(""))
}

describe("createScreen", () => {
  it("shows the last frame of a spinner", () => {
    expect(render("⠋ Installing\r⠙ Installing\r✔ Installed \n")).toEqual([
      "✔ Installed",
    ])
  })

  it("follows a redrawn progress bar", () => {
    const frames = [10, 50, 100].map((n) => `\r${ESC}[2Kdone ${n}%`)
    expect(render(`start${frames.join("")}\nend`)).toEqual(["done 100%", "end"])
  })

  it("follows tools that move up and redraw several lines", () => {
    const frame = (a: string, b: string) => `${a}\n${b}\n`
    const up = `${ESC}[2A${ESC}[0J`
    expect(
      render(
        frame("a ⠋", "b ⠋") +
          up +
          frame("a ✔", "b ⠙") +
          up +
          frame("a ✔", "b ✔")
      )
    ).toEqual(["a ✔", "b ✔"])
  })

  it("treats a line feed as a new line", () => {
    expect(render("a\nb\r\nc")).toEqual(["a", "b", "c"])
  })

  it.each([
    ["erases to the end", `hello\r${ESC}[2C${ESC}[K`, ["he"]],
    ["erases to the start", `hello\r${ESC}[2C${ESC}[1K`, ["   lo"]],
    ["backspaces", "abc\b\bX", ["aXc"]],
    ["tabs", "a\tb", ["a       b"]],
    ["moves to a column", `hello${ESC}[2GX`, ["hXllo"]],
    ["deletes characters", `hello\r${ESC}[2P`, ["llo"]],
    ["inserts characters", `hello\r${ESC}[2@`, ["  hello"]],
    ["erases characters", `hello\r${ESC}[2X`, ["  llo"]],
    ["clears the display", `a\nb${ESC}[2J${ESC}[Hc`, ["c"]],
    ["saves and restores", `a${ESC}7bc${ESC}8X`, ["aXc"]],
    ["inserts a line", `a\nb${ESC}[A\r${ESC}[Lx`, ["x", "a", "b"]],
    ["deletes a line", `a\nb\nc${ESC}[2A${ESC}[M`, ["b", "c"]],
  ])("%s", (_name, output, expected) => {
    expect(render(output)).toEqual(expected)
  })

  it("discards the alternate screen", () => {
    expect(
      render(`before\n${ESC}[?1049hfull screen app${ESC}[?1049lafter`)
    ).toEqual(["before", "after"])
  })

  it("wraps at a width", () => {
    expect(render("abcdef", { columns: 4 })).toEqual(["abcd", "ef"])
    expect(render("abcd\nx", { columns: 4 })).toEqual(["abcd", "x"])
    expect(render("abc漢", { columns: 4 })).toEqual(["abc", "漢"])
  })

  it("overwrites halves of wide characters", () => {
    expect(render("漢字\rx")).toEqual(["x 字"])
    expect(render(`漢字\r${ESC}[Cx`)).toEqual([" x字"])
    expect(render("é 👩‍💻\n")).toEqual(["é 👩‍💻"])
  })

  it("limits lines and counts what it dropped", () => {
    const screen = createScreen({ maxLines: 2 })
    screen.write("a\nb\nc\nd")
    expect(screen.lines()).toHaveLength(2)
    expect(screen.droppedLines).toBe(2)
  })

  it("keeps the count right while dropping in batches", () => {
    const screen = createScreen({ maxLines: 10, rows: 5 })
    for (let i = 0; i < 2000; i++) screen.write(i + "\n")
    expect(screen.lines()).toHaveLength(10)
    expect(screen.lines()[0]?.segments[0]?.text).toBe("1990")
    expect(screen.droppedLines).toBe(1990)
  })

  it("stays small when asked to move or insert absurdly far", () => {
    const far = render(`${ESC}[1000C`.repeat(1000) + "x")
    expect(far[0]?.length).toBeLessThanOrEqual(1_000)

    // 900 at a time: an insert that fills the line is a shortcut of its own.
    const inserted = render("ab\r" + `${ESC}[900@`.repeat(1000) + "x")
    expect(inserted[0]?.length).toBeLessThanOrEqual(1_000)

    expect(render(`a${ESC}[10000L`.repeat(1000)).length).toBeLessThanOrEqual(24)
  })

  it("does not reach above the screen", () => {
    expect(render(`a\nb\nc\nd${ESC}[99A\rX`, { rows: 2 })).toEqual([
      "a",
      "b",
      "X",
      "d",
    ])
  })
})

describe("lines", () => {
  it("is stable until something changes", () => {
    const screen = createScreen()
    screen.write("a\nb")
    const before = screen.lines()
    expect(screen.lines()).toBe(before)

    screen.write("c")
    const after = screen.lines()
    expect(after).not.toBe(before)
    // Only the line that changed is replaced, and it keeps its id.
    expect(after[0]).toBe(before[0])
    expect(after[1]).not.toBe(before[1])
    expect(after[1]?.id).toBe(before[1]?.id)
  })

  it("keeps lines that scrolled out of reach", () => {
    const screen = createScreen({ rows: 2 })
    screen.write(Array.from({ length: 50 }, (_, i) => `line ${i}`).join("\n"))
    expect(screen.lines()).toHaveLength(50)
    expect(screen.lines()[3]?.segments[0]?.text).toBe("line 3")
  })

  it("keeps styles and links", () => {
    const screen = createScreen()
    screen.write(`${ESC}[31mred${ESC}[0m ${ESC}]8;;https://a.b\x07link`)
    expect(screen.lines()[0]?.segments).toEqual([
      { text: "red", style: { fg: 1 } },
      { text: " ", style: {} },
      { text: "link", style: {}, link: "https://a.b" },
    ])
  })

  it("can be read at any point and written to afterwards", () => {
    const screen = createScreen()
    screen.write("a")
    screen.end()
    screen.write("b")
    expect(screen.lines()[0]?.segments[0]?.text).toBe("ab")
    screen.reset()
    expect(screen.lines()).toEqual([])
  })
})
