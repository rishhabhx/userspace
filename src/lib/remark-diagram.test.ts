import { remark } from "remark"
import { describe, expect, it } from "vitest"

import type { UnistTree } from "@/types/unist"

import { remarkDiagram } from "./remark-diagram"

async function transform(markdown: string) {
  const processor = remark().use(remarkDiagram)
  return (await processor.run(processor.parse(markdown))) as UnistTree
}

describe("remarkDiagram", () => {
  it("replaces mermaid fences and keeps the title", async () => {
    const tree = await transform('```mermaid title="Flow"\ngraph LR\n```')

    expect(tree.children[0]).toMatchObject({
      type: "mdxJsxFlowElement",
      name: "Diagram",
      attributes: [
        { name: "chart", value: "graph LR" },
        { name: "title", value: "Flow" },
      ],
    })
  })

  it("leaves other code alone", async () => {
    const tree = await transform("```ts\nconst a = 1\n```")
    expect(tree.children[0].type).toBe("code")
  })
})
