import { describe, expect, it } from "vitest"

import { CATEGORIES, groupByCategory } from "./categories"
import { publishedItems, testingItems } from "./index"

describe("CATEGORIES", () => {
  it("has no duplicates", () => {
    const ids = CATEGORIES.map((category) => category.id)

    expect(new Set(ids).size).toBe(ids.length)
  })

  // Otherwise the item lands under "Other" on the index page.
  it.each(
    [...publishedItems, ...testingItems].map((item) => [item.name, item])
  )("lists the first category of %s", (_, item) => {
    expect(CATEGORIES.map((category) => category.id)).toContain(
      item.categories?.[0]
    )
  })
})

describe("groupByCategory", () => {
  const entries = [
    { name: "a", category: "graphics" },
    { name: "b", category: "agents" },
    { name: "c", category: "made-up" },
    { name: "d", category: "graphics" },
    { name: "e", category: undefined },
  ]

  const groups = groupByCategory(entries, (entry) => entry.category)

  it("follows the order of CATEGORIES and leaves out empty groups", () => {
    expect(groups.map((group) => group.id)).toEqual([
      "agents",
      "graphics",
      "other",
    ])
  })

  it("keeps the order of entries within a group", () => {
    expect(groups[1]!.entries.map((entry) => entry.name)).toEqual(["a", "d"])
  })

  it("puts unknown and missing categories under Other", () => {
    expect(groups.at(-1)!.entries.map((entry) => entry.name)).toEqual([
      "c",
      "e",
    ])
  })
})
