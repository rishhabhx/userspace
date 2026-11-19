import { visit } from "unist-util-visit"

import type { UnistNode, UnistTree } from "@/types/unist"

/** Turns a ```mermaid fence into <Diagram>, keeping `title="..."` as caption. */
export function remarkDiagram() {
  return (tree: UnistTree) => {
    visit(tree, "code", (node: UnistNode, index, parent) => {
      if (node.lang !== "mermaid" || !parent || index === undefined) {
        return
      }

      const title = node.meta?.match(/title="([^"]*)"/)?.[1]

      const diagram: UnistNode = {
        type: "mdxJsxFlowElement",
        name: "Diagram",
        attributes: [
          { type: "mdxJsxAttribute", name: "chart", value: node.value },
          ...(title
            ? [{ type: "mdxJsxAttribute", name: "title", value: title }]
            : []),
        ],
        children: [],
      }

      parent.children.splice(index, 1, diagram)
    })
  }
}
