import type { FileTouch } from "@/registry/components/touched-files"
import { TouchedFiles } from "@/registry/components/touched-files"

/** What an agent might have touched while fixing the retry storm. */
const FILES: FileTouch[] = [
  { path: "src/http/client.ts", action: "read", count: 2 },
  { path: "src/http/retry.ts", action: "read", count: 3 },
  { path: "src/http/retry.ts", action: "edited", count: 2 },
  { path: "src/http/retry.test.ts", action: "created" },
  { path: "src/http/backoff.ts", action: "read" },
  { path: "src/http/backoff.ts", action: "deleted" },
  { path: "src/http/index.ts", action: "read" },
  { path: "src/config/env.ts", action: "read" },
  { path: "docs/architecture/http.md", action: "read" },
  { path: ".github/workflows/ci.yml", action: "read" },
  { path: "package.json", action: "read" },
  { path: "vitest.config.ts", action: "read" },
]

export default function TouchedFilesDemo() {
  return <TouchedFiles className="w-full max-w-md" files={FILES} />
}
