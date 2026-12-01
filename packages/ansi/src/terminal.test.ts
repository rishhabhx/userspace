import { describe, expect, it } from "vitest"

import { createScreen, strip, type ScreenOptions } from "./index.ts"
import { clusters, clusterWidth } from "./width.ts"

const ESC = "\x1b"

function render(output: string, options?: ScreenOptions) {
  const screen = createScreen(options)
  screen.write(output)
  screen.end()
  return screen
    .lines()
    .map((line) => line.segments.map(({ text }) => text).join(""))
}

const width = (text: string) =>
  [...clusters(text)].reduce((sum, cluster) => sum + clusterWidth(cluster), 0)

describe("scroll regions", () => {
  const four = { rows: 4 }
  const abcd = "a\nb\nc\nd"

  it("scrolls only the lines inside", () => {
    // Lines 2 and 3 scroll; the first and last stay.
    expect(render(`${abcd}${ESC}[2;3r${ESC}[3;1H\nnew`, four)).toEqual([
      "a",
      "c",
      "new",
      "d",
    ])
  })

  it("keeps lines that leave a region at the top", () => {
    expect(render(`${abcd}${ESC}[1;3r${ESC}[3;1H\nnew`, four)).toEqual([
      "a",
      "b",
      "c",
      "new",
      "d",
    ])
  })

  it("inserts and deletes lines inside", () => {
    expect(render(`${abcd}${ESC}[2;3r${ESC}[2;1H${ESC}[Lx`, four)).toEqual([
      "a",
      "x",
      "b",
      "d",
    ])
    expect(render(`${abcd}${ESC}[2;3r${ESC}[2;1H${ESC}[M`, four)).toEqual([
      "a",
      "c",
      "",
      "d",
    ])
  })

  it("scrolls back with a reverse index", () => {
    expect(render(`${abcd}${ESC}[H${ESC}Mtop`, four)).toEqual([
      "top",
      "a",
      "b",
      "c",
    ])
  })
})

describe("tab stops", () => {
  it("sets and clears them", () => {
    expect(render(`${ESC}[3g${ESC}[5G${ESC}H\ra\tb`)).toEqual(["a   b"])
    expect(render(`${ESC}[9G${ESC}[g\ra\tb`)).toEqual([`a${" ".repeat(15)}b`])
  })

  it("moves several at once, forwards and backwards", () => {
    expect(render(`${ESC}[2Ix`)).toEqual([`${" ".repeat(16)}x`])
    expect(render(`${ESC}[20G${ESC}[Zx`)).toEqual([`${" ".repeat(16)}x`])
  })
})

describe("line drawing", () => {
  it("draws boxes with either character set", () => {
    expect(strip(`${ESC}(0lqk${ESC}(Blqk`)).toBe("┌─┐lqk")
    expect(strip(`${ESC})0\x0elqk\x0flqk`)).toBe("┌─┐lqk")
  })

  it("saves the character set with the cursor", () => {
    expect(render(`${ESC}(0${ESC}7${ESC}(Bq${ESC}8q`)).toEqual(["─"])
  })
})

describe("widths", () => {
  it.each([
    ["a", 1],
    ["é", 1],
    ["é", 1],
    ["漢", 2],
    ["한", 2],
    ["ㅎ", 2],
    ["🚀", 2],
    ["👩‍💻", 2],
    ["👨‍👩‍👧‍👦", 2],
    ["👍🏽", 2],
    ["🇮🇳", 2],
    ["❤️", 2],
    ["✔", 1],
    ["1️⃣", 2],
    ["⌚︎", 1],
    ["क्षि", 3],
    ["​", 0],
  ])("%s takes %i", (text, expected) => {
    expect(width(text)).toBe(expected)
  })

  it("redraws over characters of any width", () => {
    expect(render("👩‍💻 ok\rdone")).toEqual(["donek"])
    expect(render("क्षिx\rab")).toEqual(["ab x"])
  })

  it("joins characters that were cut between chunks", () => {
    const screen = createScreen()
    for (const chunk of ["👩", "‍", "💻", "|", "e", "́", "|", "❤", "️"]) {
      screen.write(chunk)
    }
    screen.write(`${ESC}[8Gx`)
    expect(screen.lines()[0]?.segments[0]?.text).toBe("👩‍💻|é|❤️x")
  })

  it("limits how long one character can get", () => {
    const screen = createScreen()
    screen.write("a")
    for (let i = 0; i < 5000; i++) screen.write("́")
    expect(screen.lines()[0]?.segments[0]?.text.length).toBeLessThanOrEqual(64)

    expect(render("a" + "́".repeat(5000))[0]?.length).toBeLessThanOrEqual(64)
  })
})

describe("long lines", () => {
  it("keeps the text of a line that is only added to", () => {
    const screen = createScreen()
    for (let i = 0; i < 100; i++) screen.write("x".repeat(1000))
    expect(screen.lines()[0]?.segments).toEqual([
      { text: "x".repeat(100_000), style: {} },
    ])
  })

  it("can still be changed afterwards", () => {
    const line = render(`${"x".repeat(2000)}\r${ESC}[3Cabc`)[0]
    expect(line).toBe(`xxxabc${"x".repeat(1994)}`)
  })
})
