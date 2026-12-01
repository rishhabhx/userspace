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
