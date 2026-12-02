import type { Registry } from "shadcn/schema"

export const examples: Registry["items"] = [
  "terminal-demo",
  "terminal-replay-demo",
  "pixel-text-demo",
  "isometric-text-demo",
  "ansi-agent-demo",
  "ansi-output-demo",
  "compaction-demo",
  "agent-response-demo",
  "context-meter-demo",
  "trace-waterfall-demo",
  "agent-tree-demo",
  "patch-review-demo",
  "touched-files-demo",
].map((name) => ({
  name,
  type: "registry:example",
  files: [{ path: `examples/${name}.tsx`, type: "registry:example" }],
}))
