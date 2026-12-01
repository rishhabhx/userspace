import { describe, expect, it } from "vitest"

import { renderDiagram } from "./render-diagram"

const svg = renderDiagram("graph LR\n  A --> B", "x1")

describe("renderDiagram", () => {
  it("never requests a web font", () => {
    expect(svg).not.toContain("@import")
    expect(svg).not.toContain("fonts.googleapis.com")
  })

  it("scopes its styles to the wrapper", () => {
    expect(svg).toContain("[data-diagram] svg {")
    expect(svg).not.toMatch(/\n\s*(svg|text) \{/)
  })

  it("keeps marker ids unique per diagram", () => {
    expect(svg).toContain('id="arrowhead-x1"')
    expect(svg).toContain("url(#arrowhead-x1)")
    expect(svg).not.toContain('id="arrowhead"')
  })
})
