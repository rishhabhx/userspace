import { hex, type Color } from "./style.ts"

export type PaletteEntry = { light: string; dark: string }

/**
 * The 16 named colors, for light and dark pages. Each one has a contrast of at
 * least 4.5:1 on its background, so even "black" is readable on a dark page.
 */
export const DEFAULT_PALETTE: readonly PaletteEntry[] = [
  { light: "#24292f", dark: "#8b949e" },
  { light: "#cf222e", dark: "#ff7b72" },
  { light: "#116329", dark: "#3fb950" },
  { light: "#7d4e00", dark: "#d29922" },
  { light: "#0969da", dark: "#58a6ff" },
  { light: "#8250df", dark: "#bc8cff" },
  { light: "#1b7c83", dark: "#39c5cf" },
  { light: "#656d76", dark: "#b1bac4" },
  { light: "#57606a", dark: "#9ea7b3" },
  { light: "#a40e26", dark: "#ffa198" },
  { light: "#1a7f37", dark: "#56d364" },
  { light: "#633c01", dark: "#e3b341" },
  { light: "#0550ae", dark: "#79c0ff" },
  { light: "#6639ba", dark: "#d2a8ff" },
  { light: "#136061", dark: "#56d4dd" },
  { light: "#424a53", dark: "#ffffff" },
]

const CUBE = [0, 95, 135, 175, 215, 255]

/** The hex value of a color from the 256-color cube and gray ramp. */
export function toHex(color: Color): string {
  if (typeof color === "string") {
    return color
  }

  if (color < 16) {
    return DEFAULT_PALETTE[color]?.dark ?? "#000000"
  }

  if (color < 232) {
    const index = color - 16
    return hex(
      CUBE[Math.floor(index / 36)] ?? 0,
      CUBE[Math.floor(index / 6) % 6] ?? 0,
      CUBE[index % 6] ?? 0
    )
  }

  const gray = 8 + (color - 232) * 10
  return hex(gray, gray, gray)
}

/** The color on light and on dark pages. Only named colors differ. */
export function toShades(color: Color): PaletteEntry {
  const named = typeof color === "number" ? DEFAULT_PALETTE[color] : undefined
  const shade = named ? "" : toHex(color)

  return named ?? { light: shade, dark: shade }
}

const MIN_CONTRAST = 4.5

/** The text color itself, or black or white where it would be hard to read. */
export function legible(text: string | undefined, background: string) {
  if (text && contrast(text, background) >= MIN_CONTRAST) {
    return text
  }

  return contrast("#000000", background) > contrast("#ffffff", background)
    ? "#000000"
    : "#ffffff"
}

/** WCAG contrast ratio. */
function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

function luminance(color: string) {
  const channel = (start: number) => {
    const value = parseInt(color.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  }

  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)
}
