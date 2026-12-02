export type DiffLine = {
  kind: "context" | "add" | "delete"
  text: string
  oldLine?: number
  newLine?: number
}

export type DiffHunk = {
  /** `file:hunk`, both counted from 0. */
  id: string
  /** The `@@ -a,b +c,d @@` line, without the section name. */
  header: string
  /** Usually the function the hunk is in. */
  section?: string
  lines: DiffLine[]
}

export type DiffFile = {
  /** Null for a new file. */
  oldPath: string | null
  /** Null for a deleted file. */
  newPath: string | null
  status: "added" | "deleted" | "modified" | "renamed"
  hunks: DiffHunk[]
  additions: number
  deletions: number
  binary: boolean
}

const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@ ?(.*)$/

/**
 * Reads a unified diff, such as the output of `git diff`. Hunks are read by
 * their line counts, so a removed line that starts with `--` is not mistaken
 * for the next file.
 */
export function parsePatch(patch: string): DiffFile[] {
  const files: DiffFile[] = []
  const lines = patch.replace(/\r\n?/g, "\n").split("\n")

  let file: DiffFile | null = null
  let hunk: DiffHunk | null = null
  let oldLeft = 0
  let newLeft = 0
  let oldLine = 0
  let newLine = 0

  for (const line of lines) {
    if (file && hunk && (oldLeft > 0 || newLeft > 0)) {
      const marker = line[0]

      if (marker === "\\") {
        // "\ No newline at end of file" belongs to the line before it.
        continue
      }

      if (marker === "+") {
        hunk.lines.push({ kind: "add", text: line.slice(1), newLine })
        file.additions += 1
        newLine += 1
        newLeft -= 1
      } else if (marker === "-") {
        hunk.lines.push({ kind: "delete", text: line.slice(1), oldLine })
        file.deletions += 1
        oldLine += 1
        oldLeft -= 1
      } else {
        // Context; some tools strip the space from empty lines.
        hunk.lines.push({
          kind: "context",
          text: line.slice(1),
          oldLine,
          newLine,
        })
        oldLine += 1
        newLine += 1
        oldLeft -= 1
        newLeft -= 1
      }
      continue
    }

    if (line.startsWith("diff --git ")) {
      file = emptyFile()
      files.push(file)
      hunk = null

      const paths = /^diff --git a\/(.+) b\/(.+)$/.exec(line)
      if (paths) {
        file.oldPath = paths[1]
        file.newPath = paths[2]
      }
      continue
    }

    if (line.startsWith("--- ")) {
      // A plain unified diff has no `diff --git` line to start a file.
      if (!file || file.hunks.length > 0) {
        file = emptyFile()
        files.push(file)
        hunk = null
      }
      file.oldPath = readPath(line.slice(4), "a/")
      continue
    }

    if (!file) {
      continue
    }

    if (line.startsWith("+++ ")) {
      file.newPath = readPath(line.slice(4), "b/")
    } else if (line.startsWith("new file mode")) {
      file.oldPath = null
    } else if (line.startsWith("deleted file mode")) {
      file.newPath = null
    } else if (line.startsWith("rename from ")) {
      file.oldPath = line.slice("rename from ".length)
    } else if (line.startsWith("rename to ")) {
      file.newPath = line.slice("rename to ".length)
    } else if (line.startsWith("Binary files ")) {
      file.binary = true
    } else {
      const match = HUNK.exec(line)

      if (match) {
        oldLine = Number(match[1])
        oldLeft = match[2] === undefined ? 1 : Number(match[2])
        newLine = Number(match[3])
        newLeft = match[4] === undefined ? 1 : Number(match[4])
        hunk = {
          id: `${files.length - 1}:${file.hunks.length}`,
          header: line.slice(0, line.lastIndexOf("@@") + 2),
          section: match[5] || undefined,
          lines: [],
        }
        file.hunks.push(hunk)
      }
    }
  }

  for (const each of files) {
    each.status =
      each.oldPath === null
        ? "added"
        : each.newPath === null
          ? "deleted"
          : each.oldPath !== each.newPath
            ? "renamed"
            : "modified"
  }

  return files
}

function emptyFile(): DiffFile {
  return {
    oldPath: null,
    newPath: null,
    status: "modified",
    hunks: [],
    additions: 0,
    deletions: 0,
    binary: false,
  }
}

function readPath(value: string, prefix: string) {
  // Git may follow the path with a tab and a timestamp.
  const path = value.split("\t")[0].trim()

  if (path === "/dev/null") {
    return null
  }

  return path.startsWith(prefix) ? path.slice(prefix.length) : path
}
