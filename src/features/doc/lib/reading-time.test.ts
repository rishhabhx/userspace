import { describe, expect, it } from "vitest"

import { getReadingTime } from "./reading-time"

const words = (count: number) => "word ".repeat(count)

describe("getReadingTime", () => {
  it("is at least one minute", () => {
    expect(getReadingTime("")).toBe(1)
  })

  it("rounds prose to the nearest minute", () => {
    expect(getReadingTime(words(660))).toBe(3)
  })

  it("ignores code blocks and JSX tags", () => {
    const code = `\`\`\`ts\n${words(2000)}\n\`\`\``
    expect(getReadingTime(`${words(220)}\n${code}\n<Callout type="x">`)).toBe(1)
  })
})
