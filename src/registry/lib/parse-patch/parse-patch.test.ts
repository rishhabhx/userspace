import { describe, expect, it } from "vitest"

import { parsePatch } from "./parse-patch"

const GIT = `diff --git a/src/retry.ts b/src/retry.ts
index 3f2a1c4..8d9e0b7 100644
--- a/src/retry.ts
+++ b/src/retry.ts
@@ -1,3 +1,4 @@ export function retry() {
 const a = 1
--- a SQL comment, removed
+-- its replacement
+const b = 2
 const c = 3
\\ No newline at end of file
diff --git a/new.ts b/new.ts
new file mode 100644
index 0000000..b1c2d3e
--- /dev/null
+++ b/new.ts
@@ -0,0 +1,2 @@
+export const x = 1
+export const y = 2
diff --git a/old.ts b/old.ts
deleted file mode 100644
--- a/old.ts
+++ /dev/null
@@ -1 +0,0 @@
-export const z = 3
diff --git a/a.ts b/b.ts
similarity index 100%
rename from a.ts
rename to b.ts
diff --git a/logo.png b/logo.png
index 1111111..2222222 100644
Binary files a/logo.png and b/logo.png differ
`

describe("parsePatch", () => {
  const files = parsePatch(GIT)

  it("finds every file and its status", () => {
    expect(
      files.map((file) => [file.oldPath, file.newPath, file.status])
    ).toEqual([
      ["src/retry.ts", "src/retry.ts", "modified"],
      [null, "new.ts", "added"],
      ["old.ts", null, "deleted"],
      ["a.ts", "b.ts", "renamed"],
      ["logo.png", "logo.png", "modified"],
    ])
  })

  it("reads hunks by their line counts", () => {
    const [hunk] = files[0].hunks

    expect(hunk.id).toBe("0:0")
    expect(hunk.header).toBe("@@ -1,3 +1,4 @@")
    expect(hunk.section).toBe("export function retry() {")
    expect(hunk.lines).toEqual([
      { kind: "context", text: "const a = 1", oldLine: 1, newLine: 1 },
      { kind: "delete", text: "-- a SQL comment, removed", oldLine: 2 },
      { kind: "add", text: "-- its replacement", newLine: 2 },
      { kind: "add", text: "const b = 2", newLine: 3 },
      { kind: "context", text: "const c = 3", oldLine: 3, newLine: 4 },
    ])
  })

  it("counts additions and deletions", () => {
    expect(files.map((file) => [file.additions, file.deletions])).toEqual([
      [2, 1],
      [2, 0],
      [0, 1],
      [0, 0],
      [0, 0],
    ])
  })

  it("defaults a missing count to one line", () => {
    expect(files[2].hunks[0].lines).toHaveLength(1)
  })

  it("marks binary files", () => {
    expect(files[4].binary).toBe(true)
  })

  it("reads a plain unified diff", () => {
    const plain = parsePatch(
      "--- a.txt\t2026-01-01\n+++ a.txt\t2026-01-02\n@@ -1 +1 @@\n-x\n+y\n--- b.txt\n+++ b.txt\n@@ -1 +1 @@\n-1\n+2\n"
    )

    expect(plain.map((file) => file.newPath)).toEqual(["a.txt", "b.txt"])
    expect(plain[1].hunks[0].id).toBe("1:0")
  })

  it("accepts Windows line endings", () => {
    expect(parsePatch(GIT.replace(/\n/g, "\r\n"))).toEqual(files)
  })
})
