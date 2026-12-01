import type { DocEntry } from "fumadocs-typescript"
import { visit } from "unist-util-visit"

import type { UnistNode, UnistTree } from "@/types/unist"
import { generator } from "@/lib/auto-type-table"

/** Replaces <AutoTypeTable> with a Markdown table, for the `.md` routes. */
export function remarkTypeTable() {
  return async (tree: UnistTree) => {
    const tables: { node: UnistNode; path: string; name: string }[] = []

    visit(tree, (node: UnistNode) => {
      if (node.name === "AutoTypeTable") {
        const attribute = (name: string) =>
          node.attributes?.find((item) => item.name === name)?.value as string

        tables.push({ node, path: attribute("path"), name: attribute("name") })
      }
    })

    for (const { node, path, name } of tables) {
      const docs = await generator.generateTypeTable({ path, name })
      const table = toTable(docs.flatMap((doc) => doc.entries))

      for (const key of Object.keys(node)) {
        delete node[key as keyof UnistNode]
      }
      Object.assign(node, table)
    }
  }
}

const text = (value: string): UnistNode => ({ type: "text", value })
const code = (value: string): UnistNode => ({ type: "inlineCode", value })

/** Doc comments use backticks for code. */
const prose = (value: string): UnistNode[] =>
  value
    .replace(/\s+/g, " ")
    .trim()
    .split("`")
    .map((part, index) => (index % 2 === 1 ? code(part) : text(part)))

const row = (...cells: UnistNode[][]): UnistNode => ({
  type: "tableRow",
  children: cells.map((children) => ({ type: "tableCell", children })),
})

export function toTable(
  entries: Pick<DocEntry, "name" | "type" | "required" | "description">[]
): UnistNode {
  return {
    type: "table",
    children: [
      row(
        [text("Prop")],
        [text("Type")],
        [text("Required")],
        [text("Description")]
      ),
      ...entries.map((entry) =>
        row(
          [code(entry.name)],
          [code(entry.type.replace(/ \| undefined$/, ""))],
          [text(entry.required ? "yes" : "no")],
          prose(entry.description)
        )
      ),
    ],
  }
}
