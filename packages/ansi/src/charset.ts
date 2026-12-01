/** DEC special graphics, which older programs use to draw boxes. */
const GRAPHICS = "◆▒␉␌␍␊°±␤␋┘┐┌└┼⎺⎻─⎼⎽├┤┴┬│≤≥π≠£·"

/** Characters from ` to ~ as line drawing. */
export function toGraphics(text: string) {
  return text.replace(
    /[`-~]/g,
    (char) => GRAPHICS[char.charCodeAt(0) - 0x60] ?? char
  )
}
