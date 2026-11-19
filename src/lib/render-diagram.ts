import { renderMermaidSVG } from "beautiful-mermaid"

/**
 * Renders Mermaid source to an SVG string. Colors are theme variables, so the
 * same markup works in light and dark mode.
 *
 * The renderer assumes its SVG is alone on the page. `id` keeps the arrowhead
 * markers of several diagrams apart, and its styles are scoped to the wrapper
 * (`data-diagram`) instead of leaking into every SVG.
 */
export function renderDiagram(chart: string, id: string) {
  return (
    renderMermaidSVG(chart, {
      bg: "var(--background)",
      fg: "var(--foreground)",
      muted: "var(--muted-foreground)",
      line: "var(--muted-foreground)",
      accent: "var(--foreground)",
      transparent: true,
    })
      // Never fetch a web font; the site's own is already loaded.
      .replace(/\s*@import url\('[^']*'\);/g, "")
      .replace(/(^|\n)\s*text \{[^}]*\}/, (match) =>
        match.replace(
          /text \{[^}]*\}/,
          "[data-diagram] text { font-family: var(--font-mono), monospace; }"
        )
      )
      .replace(/(^|\n)(\s*)svg \{/, "$1$2[data-diagram] svg {")
      .replace(/\barrowhead\b/g, `arrowhead-${id}`)
  )
}
