import { describe, expect, it } from "vitest"

import type { FileTouch, FileTreeNode } from "./touched-files"
import { buildFileTree, countFiles, filterTree } from "./touched-files"

const files: FileTouch[] = [
  { path: "src/http/retry.ts", action: "read", count: 3 },
  { path: "src/http/retry.ts", action: "edited" },
  { path: "src/http/backoff.ts", action: "deleted" },
  { path: "./package.json", action: "read" },
  { path: "docs/architecture/http.md", action: "read" },
  { path: "src/index.ts", action: "created" },
]

const names = (nodes: FileTreeNode[]): unknown[] =>
  nodes.map((node) =>
    node.children ? [node.name, names(node.children)] : node.name
  )

describe("buildFileTree", () => {
  const tree = buildFileTree(files)

  it("puts folders first and joins single folders", () => {
    expect(names(tree)).toEqual([
      ["docs/architecture", ["http.md"]],
      ["src", [["http", ["backoff.ts", "retry.ts"]], "index.ts"]],
      "package.json",
    ])
  })

  it("merges entries for the same path", () => {
    const src = tree.find((node) => node.name === "src")
    const http = src?.children?.find((node) => node.name === "http")
    const retry = http?.children?.find((node) => node.name === "retry.ts")

    expect(retry?.actions).toEqual({ read: 3, edited: 1 })
    expect(retry?.path).toBe("src/http/retry.ts")
  })

  it("keeps the full path of a joined folder", () => {
    expect(tree[0].path).toBe("docs/architecture")
  })
})

describe("countFiles", () => {
  it("counts files, not actions", () => {
    expect(countFiles(buildFileTree(files))).toEqual({
      all: 5,
      read: 3,
      edited: 1,
      created: 1,
      deleted: 1,
    })
  })
})

describe("filterTree", () => {
  it("keeps matching files and the folders that lead to them", () => {
    expect(names(filterTree(buildFileTree(files), "edited"))).toEqual([
      ["src", [["http", ["retry.ts"]]]],
    ])
  })
})
