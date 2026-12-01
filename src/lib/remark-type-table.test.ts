import { remark } from "remark"
import remarkGfm from "remark-gfm"
import { describe, expect, it } from "vitest"

import { toTable } from "./remark-type-table"

describe("toTable", () => {
  it("prints a Markdown table", () => {
    const markdown = remark()
      .use(remarkGfm)
      .stringify({
        type: "root",
        children: [
          toTable([
            {
              name: "kind",
              type: '"a" | "b"',
              required: true,
              description: "Which\n`one`.",
            },
            {
              name: "title",
              type: "string | undefined",
              required: false,
              description: "",
            },
          ]),
        ],
      } as never)

    expect(markdown).toContain("| `kind`")
    expect(markdown).toContain('`"a" \\| "b"`')
    expect(markdown).toContain("Which `one`.")
    expect(markdown).not.toContain("undefined")
  })
})
