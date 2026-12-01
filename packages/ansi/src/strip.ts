import { createTokenizer } from "./tokenizer.ts"

// Anything that is not text, a tab, a line feed or a carriage return.
const NEEDS_WORK = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/

/**
 * Removes every escape sequence and control character except tabs, line feeds
 * and carriage returns. All text stays, including text that a terminal would
 * have overwritten; use `toText` for what was left on screen.
 */
export function strip(text: string): string {
  if (!NEEDS_WORK.test(text)) {
    return text
  }

  let result = ""

  const tokenizer = createTokenizer({
    text(value) {
      result += value
    },
    control(code) {
      if (code === 0x09 || code === 0x0a || code === 0x0d) {
        result += String.fromCharCode(code)
      } else if (code === 0x85) {
        result += "\n"
      }
    },
    csi() {},
    esc() {},
    osc() {},
  })

  tokenizer.write(text)
  tokenizer.end()

  return result
}
