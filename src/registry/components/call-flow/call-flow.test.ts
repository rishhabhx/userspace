import { describe, expect, it } from "vitest"

import { layoutFlow } from "./call-flow"

describe("layoutFlow", () => {
  const steps = [
    { id: "greet", label: "Greet", next: ["verify"] },
    { id: "verify", label: "Verify", next: ["order", "billing"] },
    { id: "order", label: "Order", next: ["wrap"] },
    { id: "billing", label: "Billing", next: ["wrap", "verify"] },
    { id: "wrap", label: "Wrap up" },
  ]

  it("puts each step one row below the first step that leads to it", () => {
    expect(layoutFlow(steps).rows).toEqual([
      ["greet"],
      ["verify"],
      ["order", "billing"],
      ["wrap"],
    ])
  })

  it("places steps by row and column", () => {
    expect(layoutFlow(steps).place.get("billing")).toEqual({
      row: 2,
      column: 1,
      columns: 2,
    })
  })

  it("marks edges that lead back up as back edges", () => {
    const back = layoutFlow(steps).edges.filter((edge) => edge.back)
    expect(back).toEqual([{ from: "billing", to: "verify", back: true }])
  })

  it("keeps steps nothing leads to, at the bottom", () => {
    const { rows } = layoutFlow([
      { id: "a", label: "A", next: ["b"] },
      { id: "b", label: "B" },
      { id: "orphan", label: "Orphan" },
    ])
    expect(rows).toEqual([["a"], ["b"], ["orphan"]])
  })

  it("drops edges to steps that do not exist", () => {
    const { edges } = layoutFlow([{ id: "a", label: "A", next: ["missing"] }])
    expect(edges).toEqual([])
  })
})
