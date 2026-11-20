import { describe, expect, it } from "vitest"

import type { Doc } from "@/features/doc/types/document"

import { findNeighbour, getAllDocs, getDoc } from "./documents"

const docs = ["a", "b", "c"].map((slug) => ({ slug }) as Doc)

describe("findNeighbour", () => {
  it("returns both neighbours in the middle", () => {
    const { previous, next } = findNeighbour(docs, "b")
    expect(previous?.slug).toBe("a")
    expect(next?.slug).toBe("c")
  })

  it("returns null at the ends and for unknown slugs", () => {
    expect(findNeighbour(docs, "a").previous).toBeNull()
    expect(findNeighbour(docs, "c").next).toBeNull()
    expect(findNeighbour(docs, "missing")).toEqual({
      previous: null,
      next: null,
    })
  })
})

describe("content", () => {
  it("parses every document", () => {
    expect(getAllDocs().length).toBeGreaterThan(0)
  })

  it("never shadows a static route with a slug", () => {
    expect(getAllDocs().filter((doc) => doc.slug === "rss")).toEqual([])
  })

  it("looks documents up by section and slug", () => {
    const [doc] = getAllDocs()
    expect(getDoc(doc.section, doc.slug)).toEqual(doc)
    expect(getDoc(doc.section, "missing")).toBeUndefined()
  })
})
