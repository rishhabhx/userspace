import type { Registry } from "shadcn/schema"

export const examples: Registry["items"] = [
  {
    name: "terminal-demo",
    type: "registry:example",
    files: [{ path: "examples/terminal-demo.tsx", type: "registry:example" }],
  },
  {
    name: "terminal-replay-demo",
    type: "registry:example",
    files: [
      { path: "examples/terminal-replay-demo.tsx", type: "registry:example" },
    ],
  },
]
