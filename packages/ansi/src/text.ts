import type { Line } from "./row.ts"
import { createScreen, type ScreenOptions } from "./screen.ts"

export type TextOptions = Omit<ScreenOptions, "maxLines"> & {
  /** Keeps the start and the end of longer output, and notes what was cut. */
  maxLines?: number
  /**
   * What to do with concealed text, which a person cannot see. It is dropped by
   * default, since it can carry instructions meant only for a model.
   */
  hidden?: "drop" | "keep"
  /** The line that stands for the ones left out. */
  omission?: (count: number) => string
}

/** How much of the line budget goes to the start; errors tend to be at the end. */
const HEAD_SHARE = 1 / 3

/**
 * The output as a person would have read it: without codes, with spinners and
 * progress bars reduced to their last state. Meant for models and for logs.
 */
export function toText(
  output: string,
  {
    maxLines = Infinity,
    hidden = "drop",
    omission = (count) => `… ${count} lines omitted …`,
    ...options
  }: TextOptions = {}
): string {
  const screen = createScreen(options)
  screen.write(output)
  screen.end()

  const lines = screen.lines().map((line) => lineText(line, hidden).trimEnd())

  while (lines.length > 0 && lines.at(-1) === "") {
    lines.pop()
  }

  if (lines.length <= maxLines) {
    return lines.join("\n")
  }

  const budget = Math.max(0, Math.floor(maxLines))
  const head = Math.floor(budget * HEAD_SHARE)
  const tail = budget - head
  const omitted = lines.length - head - tail

  return [
    ...lines.slice(0, head),
    omission(omitted),
    ...(tail > 0 ? lines.slice(-tail) : []),
  ].join("\n")
}

function lineText({ segments }: Line, hidden: "drop" | "keep") {
  return segments
    .filter(({ style }) => hidden === "keep" || !style.hidden)
    .map(({ text }) => text)
    .join("")
}
