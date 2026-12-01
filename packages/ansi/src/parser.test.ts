import { describe, expect, it } from "vitest"

import { createParser, parse, strip, type Segment } from "./index.ts"

const ESC = "\x1b"

/** Joins neighbours that look the same, as one write would have done. */
function merge(segments: Segment[]) {
  const merged: Segment[] = []
  for (const segment of segments) {
    const last = merged.at(-1)
    if (
      last &&
      last.link === segment.link &&
      JSON.stringify(last.style) === JSON.stringify(segment.style)
    ) {
      merged[merged.length - 1] = { ...last, text: last.text + segment.text }
    } else {
      merged.push(segment)
    }
  }
  return merged
}

describe("parse", () => {
  it("splits text by style", () => {
    expect(parse(`a${ESC}[1;31mb${ESC}[0mc`)).toEqual([
      { text: "a", style: {} },
      { text: "b", style: { bold: true, fg: 1 } },
      { text: "c", style: {} },
    ])
  })

  it.each([
    ["31", { fg: 1 }],
    ["97", { fg: 15 }],
    ["44", { bg: 4 }],
    ["103", { bg: 11 }],
    ["38;5;208", { fg: 208 }],
    ["48;2;1;2;3", { bg: "#010203" }],
    ["38:5:208", { fg: 208 }],
    ["38:2:255:0:10", { fg: "#ff000a" }],
    ["38:2::255:0:10", { fg: "#ff000a" }],
    ["4", { underline: "single" }],
    ["4:3", { underline: "curly" }],
    ["21", { underline: "double" }],
    ["58;5;9;4", { underlineColor: 9, underline: "single" }],
    [
      "1;2;3;5;7;8;9;53",
      {
        bold: true,
        dim: true,
        italic: true,
        blink: true,
        inverse: true,
        hidden: true,
        strike: true,
        overline: true,
      },
    ],
  ])("reads SGR %s", (params, style) => {
    expect(parse(`${ESC}[${params}mx`)).toEqual([{ text: "x", style }])
  })

  it.each([
    ["1;22", {}],
    ["31;39", {}],
    ["4;24", {}],
    ["4:3;4:0", {}],
    ["31;", {}],
    ["38;5;300", {}],
    ["38;2;1;2;999", {}],
    ["38;7;31", { fg: 1 }],
    ["999;31", { fg: 1 }],
  ])("handles %s", (params, style) => {
    expect(parse(`${ESC}[${params}mx`)).toEqual([{ text: "x", style }])
  })

  it("does not mistake other sequences ending in m for colors", () => {
    expect(parse(`${ESC}[>4;31mx`)).toEqual([{ text: "x", style: {} }])
  })

  it("merges neighbours that look the same", () => {
    expect(parse(`a${ESC}[31m${ESC}[39mb${ESC}[2Kc`)).toEqual([
      { text: "abc", style: {} },
    ])
  })

  it("reads 8-bit control characters", () => {
    expect(parse("\x9b31mx")).toEqual([{ text: "x", style: { fg: 1 } }])
  })

  it("keeps tabs, line feeds and carriage returns, and drops the rest", () => {
    expect(parse("a\tb\r\n\x07\x00c\x7f")).toEqual([
      { text: "a\tb\r\nc", style: {} },
    ])
  })
})

describe("links", () => {
  const link = (uri: string) =>
    `${ESC}]8;id=1;${uri}${ESC}\\text${ESC}]8;;${ESC}\\after`

  it("reads hyperlinks with either terminator", () => {
    const expected = [
      { text: "text", style: {}, link: "https://a.b/c;d" },
      { text: "after", style: {} },
    ]
    expect(parse(link("https://a.b/c;d"))).toEqual(expected)
    expect(
      parse(link("https://a.b/c;d").replaceAll(`${ESC}\\`, "\x07"))
    ).toEqual(expected)
  })

  it.each([
    "javascript:alert(1)",
    "JaVaScRiPt:alert(1)",
    "data:text/html,x",
    "file:///etc/passwd",
    "vbscript:x",
    "not a url",
  ])("drops %s but keeps the text", (uri) => {
    expect(parse(link(uri))).toEqual([{ text: "textafter", style: {} }])
  })

  it("accepts other protocols on request", () => {
    expect(
      parse(link("vscode://file/a"), { protocols: ["vscode:"] })[0]?.link
    ).toBe("vscode://file/a")
  })
})

describe("recovery", () => {
  it("ends an unterminated command at the end of the line", () => {
    expect(strip(`${ESC}]0;title\nnext line`)).toBe("\nnext line")
  })

  it("gives up on an unterminated image after a limit", () => {
    const rest = "y".repeat(10)
    expect(strip(`${ESC}Pq${"x".repeat((1 << 20) + 1)}${rest}`)).toContain(rest)
  })

  it("keeps text after a broken sequence", () => {
    expect(strip(`${ESC}[31é`)).toBe("é")
    expect(strip(`${ESC}[31\x18ok`)).toBe("ok")
    expect(strip(`${ESC}${ESC}[31mok`)).toBe("ok")
  })

  it("skips absurdly long sequences without collecting them", () => {
    expect(strip(`${ESC}[${"1;".repeat(10_000)}mok`)).toBe("ok")
    expect(strip(`${ESC}]52;c;${"A".repeat(100_000)}\x07ok`)).toBe("ok")
  })
})

describe("createParser", () => {
  it("carries styles and partial sequences over to the next chunk", () => {
    const parser = createParser()
    expect(parser.write(`a${ESC}`)).toEqual([{ text: "a", style: {} }])
    expect(parser.write("[3")).toEqual([])
    expect(parser.write("1mb")).toEqual([{ text: "b", style: { fg: 1 } }])
    expect(parser.write("c")).toEqual([{ text: "c", style: { fg: 1 } }])
  })

  it("does not break characters outside the basic plane", () => {
    const parser = createParser()
    const segments = [
      ...parser.write("\ud83d"),
      ...parser.write("\ude80"),
      ...parser.end(),
    ]
    expect(segments.map(({ text }) => text).join("")).toBe("🚀")
  })

  it("starts over after end", () => {
    const parser = createParser()
    parser.write(`${ESC}[31ma`)
    parser.end()
    expect(parser.write("b")).toEqual([{ text: "b", style: {} }])
  })

  it("gives the same result however the output is cut", () => {
    const random = seeded(1)
    const pieces = [
      "text",
      "é",
      "漢",
      "🚀",
      "\n",
      "\r",
      "\t",
      "\x07",
      `${ESC}[1m`,
      `${ESC}[38;2;9;8;7m`,
      `${ESC}[0m`,
      `${ESC}[4:3m`,
      `${ESC}[2K`,
      `${ESC}[?25l`,
      `${ESC}]8;;https://a.b\x07`,
      `${ESC}]8;;${ESC}\\`,
      `${ESC}]0;t\x07`,
      `${ESC}Pq#0${ESC}\\`,
      `${ESC}(B`,
      `${ESC}[`,
      `${ESC}`,
      "\x9b31m",
      "\x18",
    ]

    for (let round = 0; round < 300; round++) {
      const output = Array.from(
        { length: 30 },
        () => pieces[Math.floor(random() * pieces.length)]
      ).join("")
      const parser = createParser()
      const segments: Segment[] = []
      for (let i = 0; i < output.length; ) {
        const size = 1 + Math.floor(random() * 5)
        segments.push(...parser.write(output.slice(i, i + size)))
        i += size
      }
      segments.push(...parser.end())

      expect(merge(segments)).toEqual(merge(parse(output)))
    }
  })
})

describe("strip", () => {
  it("returns plain text as is", () => {
    const text = "plain\ttext\r\n漢字 🚀"
    expect(strip(text)).toBe(text)
  })

  it("leaves no control characters in random input", () => {
    const random = seeded(2)
    for (let round = 0; round < 300; round++) {
      const input = Array.from({ length: 60 }, () =>
        String.fromCharCode(Math.floor(random() * 0xa0))
      ).join("")
      expect(strip(input)).not.toMatch(
        /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/
      )
    }
  })
})

/** A small deterministic generator, so a failure can be reproduced. */
function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}
