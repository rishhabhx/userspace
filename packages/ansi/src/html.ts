import { isAllowed, SAFE_PROTOCOLS } from "./link.ts"
import { DEFAULT_PALETTE, toHex } from "./palette.ts"
import { parse, type Segment } from "./parser.ts"
import type { Color, Style } from "./style.ts"

export type HtmlOptions = {
  /** Protocols that links may use. Defaults to `http:`, `https:`, `mailto:`. */
  protocols?: readonly string[]
}

/**
 * The style as CSS properties in camelCase, ready for React's `style`.
 *
 * The 16 named colors read `--ansi-0` to `--ansi-15`, so a theme can override
 * them, and fall back to a palette that follows `color-scheme`.
 */
export function toCss(style: Style): Record<string, string> {
  const css: Record<string, string> = {}

  let color = style.fg === undefined ? undefined : toCssColor(style.fg)
  let background = style.bg === undefined ? undefined : toCssColor(style.bg)

  if (style.inverse) {
    const swapped = background ?? "var(--ansi-background, Canvas)"
    background = color ?? "var(--ansi-foreground, CanvasText)"
    color = swapped
  }

  if (color) css.color = color
  if (background) css.backgroundColor = background
  if (style.bold) css.fontWeight = "bold"
  if (style.dim) css.opacity = "0.6"
  if (style.italic) css.fontStyle = "italic"
  if (style.hidden) css.visibility = "hidden"

  const lines = [
    style.underline && "underline",
    style.overline && "overline",
    style.strike && "line-through",
  ].filter(Boolean)

  if (lines.length > 0) {
    css.textDecorationLine = lines.join(" ")
  }

  if (style.underline && style.underline !== "single") {
    css.textDecorationStyle =
      style.underline === "curly" ? "wavy" : style.underline
  }

  if (style.underline && style.underlineColor !== undefined) {
    css.textDecorationColor = toCssColor(style.underlineColor)
  }

  return css
}

function toCssColor(color: Color) {
  const named = typeof color === "number" ? DEFAULT_PALETTE[color] : undefined

  return named
    ? `var(--ansi-${color}, light-dark(${named.light}, ${named.dark}))`
    : toHex(color)
}

/**
 * Renders output as HTML for `<pre>`. Text and attributes are escaped and links
 * are checked, so untrusted output is safe to insert.
 */
export function toHtml(
  input: string | readonly Segment[],
  { protocols = SAFE_PROTOCOLS }: HtmlOptions = {}
): string {
  const segments =
    typeof input === "string" ? parse(input, { protocols }) : input

  // Segments share their style objects, so each one is rendered once.
  const attributes = new Map<Style, string>()
  let html = ""

  for (const segment of segments) {
    let attribute = attributes.get(segment.style)
    if (attribute === undefined) {
      attribute = styleAttribute(segment.style)
      attributes.set(segment.style, attribute)
    }
    html += renderSegment(segment, attribute, protocols)
  }

  return html
}

function styleAttribute(style: Style) {
  const css = Object.entries(toCss(style))
    .map(([property, value]) => `${toKebab(property)}:${value}`)
    .join(";")

  return css ? ` style="${escapeHtml(css)}"` : ""
}

function renderSegment(
  { text, link }: Segment,
  attribute: string,
  protocols: readonly string[]
) {
  const content = escapeHtml(text)

  if (link !== undefined && isAllowed(link, protocols)) {
    return `<a href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer nofollow"${attribute}>${content}</a>`
  }

  return attribute ? `<span${attribute}>${content}</span>` : content
}

const toKebab = (property: string) =>
  property.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)

const ENTITIES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char)
}
