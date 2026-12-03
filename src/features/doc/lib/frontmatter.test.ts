import { describe, expect, it } from "vitest"

import { parseFrontmatter } from "./frontmatter"

const valid = {
  title: "Title",
  description: "Description",
  createdAt: "2026-01-31",
  updatedAt: new Date("2026-02-01"),
}

describe("parseFrontmatter", () => {
  it("normalizes dates and fills in defaults", () => {
    expect(parseFrontmatter(valid, "a.mdx")).toMatchObject({
      createdAt: "2026-01-31",
      updatedAt: "2026-02-01",
      draft: false,
      testing: false,
      tags: [],
    })
  })

  it("names the file when a field is missing", () => {
    expect(() => parseFrontmatter({ ...valid, title: "" }, "a.mdx")).toThrow(
      /a\.mdx/
    )
  })

  it("rejects unknown fields, which are usually typos", () => {
    expect(() => parseFrontmatter({ ...valid, tag: ["a"] }, "a.mdx")).toThrow(
      /tag/
    )
  })

  it("rejects an unknown status", () => {
    expect(() =>
      parseFrontmatter({ ...valid, status: "released" }, "a.mdx")
    ).toThrow(/status/)
  })
})
