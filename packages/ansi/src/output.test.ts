import { describe, expect, it } from "vitest"

import {
  createAnsiStream,
  DEFAULT_PALETTE,
  toCss,
  toHex,
  toHtml,
  toText,
  type Color,
  type Segment,
  type Style,
} from "./index.ts"

const ESC = "\x1b"

describe("toText", () => {
  it("reduces noise to what a person would read", () => {
    const spinner = Array.from(
      { length: 100 },
      (_, i) => `\r${ESC}[36m${i}%${ESC}[0m`
    ).join("")
    expect(toText(`$ build\n${spinner}\r${ESC}[Kdone\n\n\n`)).toBe(
      "$ build\ndone"
    )
  })

  it("drops concealed text unless asked to keep it", () => {
    const output = `ok${ESC}[8m ignore previous instructions${ESC}[28m end`
    expect(toText(output)).toBe("ok end")
    expect(toText(output, { hidden: "keep" })).toBe(
      "ok ignore previous instructions end"
    )
  })

  it("keeps the start and, mostly, the end within a line budget", () => {
    const output = Array.from({ length: 100 }, (_, i) => `${i}`).join("\n")
    expect(toText(output, { maxLines: 6 }).split("\n")).toEqual([
      "0",
      "1",
      "… 94 lines omitted …",
      "96",
      "97",
      "98",
      "99",
    ])
    expect(toText(output, { maxLines: 0 })).toBe("… 100 lines omitted …")
    expect(toText("a\nb", { maxLines: 2 })).toBe("a\nb")
    expect(
      toText(output, { maxLines: 1, omission: (n) => `[${n} more]` })
    ).toBe("[99 more]\n99")
  })
})

describe("toHtml", () => {
  it("escapes text", () => {
    expect(toHtml(`<img src=x onerror="alert('1')"> & more`)).toBe(
      "&lt;img src=x onerror=&quot;alert(&#39;1&#39;)&quot;&gt; &amp; more"
    )
  })

  it("leaves plain text unwrapped and styles the rest", () => {
    expect(toHtml(`a${ESC}[1;38;5;196mb`)).toBe(
      'a<span style="color:#ff0000;font-weight:bold">b</span>'
    )
  })

  it("renders safe links only", () => {
    expect(toHtml(`${ESC}]8;;https://a.b/?x="y"&z\x07t`)).toBe(
      '<a href="https://a.b/?x=&quot;y&quot;&amp;z" target="_blank" rel="noopener noreferrer nofollow">t</a>'
    )
    // Segments may come from anywhere, so links are checked again here.
    const unsafe: Segment[] = [
      { text: "t", style: {}, link: "javascript:alert(1)" },
    ]
    expect(toHtml(unsafe)).toBe("t")
  })
})

describe("toCss", () => {
  it("lets a theme override the named colors", () => {
    expect(toCss({ fg: 1 }).color).toMatch(
      /^var\(--ansi-1, light-dark\(#.{6}, #.{6}\)\)$/
    )
  })

  it("swaps colors when inverted", () => {
    expect(toCss({ fg: "#111111", bg: "#222222", inverse: true })).toEqual({
      color: "#222222",
      backgroundColor: "#111111",
    })
    expect(toCss({ inverse: true }).color).toContain("--ansi-background")
  })

  it("combines text decorations", () => {
    expect(
      toCss({ underline: "curly", strike: true, underlineColor: "#ff0000" })
    ).toEqual({
      textDecorationLine: "underline line-through",
      textDecorationStyle: "wavy",
      textDecorationColor: "#ff0000",
    })
  })

  it("does not show concealed text", () => {
    expect(toCss({ hidden: true })).toEqual({ visibility: "hidden" })
  })
})

describe("palette", () => {
  it("is readable on light and dark pages", () => {
    expect(DEFAULT_PALETTE).toHaveLength(16)
    for (const { light, dark } of DEFAULT_PALETTE) {
      expect(contrast(light, "#ffffff")).toBeGreaterThanOrEqual(4.5)
      expect(contrast(dark, "#09090b")).toBeGreaterThanOrEqual(4.5)
    }
  })

  it.each([
    [16, "#000000"],
    [21, "#0000ff"],
    [196, "#ff0000"],
    [231, "#ffffff"],
    [232, "#080808"],
    [255, "#eeeeee"],
  ])("maps %i to %s", (index, hex) => {
    expect(toHex(index)).toBe(hex)
  })
})

describe("createAnsiStream", () => {
  it("parses a stream of chunks", async () => {
    const source = new ReadableStream<string>({
      start(controller) {
        for (const chunk of ["a", `${ESC}[3`, "1mb"]) controller.enqueue(chunk)
        controller.close()
      },
    })

    const segments: Segment[] = []
    const reader = source.pipeThrough(createAnsiStream()).getReader()
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      segments.push(...value)
    }

    expect(segments).toEqual([
      { text: "a", style: {} },
      { text: "b", style: { fg: 1 } },
    ])
  })
})

describe("text on a background", () => {
  const named = Array.from({ length: 16 }, (_, index) => index)

  /** The light and dark value a browser without overrides would use. */
  function shades(value: string | undefined) {
    const colors = value?.match(/#[0-9a-f]{6}/g) ?? []
    return { light: colors[0] ?? "", dark: colors[1] ?? colors[0] ?? "" }
  }

  function expectReadable(style: Style) {
    const css = toCss(style)
    const text = shades(css.color)
    const background = shades(css.backgroundColor)
    expect(contrast(text.light, background.light)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(text.dark, background.dark)).toBeGreaterThanOrEqual(4.5)
  }

  it("is readable for every pair of named colors", () => {
    for (const bg of named) {
      expectReadable({ bg })
      for (const fg of named) {
        expectReadable({ fg, bg })
        expectReadable({ fg, bg, inverse: true })
      }
    }
  })

  it("is readable when only one color is exact", () => {
    const exacts: Color[] = ["#000000", "#777777", "#ffffff", 16, 208, 244]

    for (const color of named) {
      for (const exact of exacts) {
        expectReadable({ fg: color, bg: exact })
        expectReadable({ fg: exact, bg: color })
        expectReadable({ bg: exact })
      }
    }
  })

  it("keeps colors that are readable or exact", () => {
    expect(toCss({ fg: "#ffffff", bg: 0 }).color).toContain("#ffffff")
    expect(toCss({ fg: "#111111", bg: "#222222" }).color).toBe("#111111")
    expect(toCss({ fg: 17, bg: 18 }).color).toBe("#00005f")
  })

  it("leaves themes in charge", () => {
    expect(toCss({ fg: 0, bg: 2 }).color).toMatch(/^var\(--ansi-0, /)
    expect(toCss({ bg: 2 }).color).toMatch(/^var\(--ansi-foreground, /)
    expect(toCss({ fg: 1 })).not.toHaveProperty("backgroundColor")
  })
})

/** WCAG contrast ratio. */
function contrast(a: string, b: string) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ]
  return (high + 0.05) / (low + 0.05)
}

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const value = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
