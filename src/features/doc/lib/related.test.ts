import { describe, expect, it } from "vitest"

import type { Doc } from "@/features/doc/types/document"

import { getRelatedDocs, getSeries } from "./related"

function doc(
  slug: string,
  tags: string[],
  createdAt = "2026-01-01",
  order?: number
) {
  return {
    section: "writing",
    slug,
    content: "",
    metadata: {
      tags,
      createdAt,
      series: order === undefined ? undefined : { name: "s", order },
    },
  } as unknown as Doc
}

describe("getRelatedDocs", () => {
  it("ranks by shared tags, then recency, and drops unrelated docs", () => {
    const current = doc("current", ["a", "b"])
    const related = getRelatedDocs(current, [
      current,
      doc("one", ["a"], "2026-01-01"),
      doc("newer", ["b"], "2026-02-01"),
      doc("both", ["a", "b"]),
      doc("none", ["c"]),
    ])

    expect(related.map(({ slug }) => slug)).toEqual(["both", "newer", "one"])
  })
})

describe("getSeries", () => {
  it("sorts the parts", () => {
    const first = doc("first", [], undefined, 1)
    const second = doc("second", [], undefined, 2)

    expect(getSeries(first, [second, first, doc("other", [])])).toEqual([
      first,
      second,
    ])
  })

  it("is empty without a series", () => {
    expect(getSeries(doc("x", []), [])).toEqual([])
  })
})
