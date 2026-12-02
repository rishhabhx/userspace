import { getRegistryItemUrls } from "@/utils/registry"
import type { Registry } from "shadcn/schema"

export const components: Registry["items"] = [
  {
    name: "agent-response",
    type: "registry:component",
    title: "Agent response",
    description:
      "How an agent reached its answer: thinking, searches and tool calls, as they happen.",
    dependencies: ["lucide-react"],
    files: [
      {
        path: "components/agent-response/agent-response.tsx",
        type: "registry:component",
        target: "@components/agent-response.tsx",
      },
    ],
    categories: ["agents"],
  },
  {
    name: "context-meter",
    type: "registry:component",
    title: "Context meter",
    description:
      "What fills a context window, and where clearing and compaction start.",
    files: [
      {
        path: "components/context-meter/context-meter.tsx",
        type: "registry:component",
        target: "@components/context-meter.tsx",
      },
    ],
    categories: ["agents"],
  },
  {
    name: "trace-waterfall",
    type: "registry:component",
    title: "Trace waterfall",
    description:
      "Every model call, tool call and subagent of a run, on one timeline.",
    dependencies: ["lucide-react"],
    files: [
      {
        path: "components/trace-waterfall/trace-waterfall.tsx",
        type: "registry:component",
        target: "@components/trace-waterfall.tsx",
      },
    ],
    categories: ["agents"],
  },
  {
    name: "agent-tree",
    type: "registry:component",
    title: "Agent tree",
    description: "A lead agent and its subagents, with what each one is doing.",
    dependencies: ["lucide-react"],
    files: [
      {
        path: "components/agent-tree/agent-tree.tsx",
        type: "registry:component",
        target: "@components/agent-tree.tsx",
      },
    ],
    categories: ["agents"],
  },
  {
    name: "patch-review",
    type: "registry:component",
    title: "Patch review",
    description:
      "Changes an agent proposes, accepted or rejected one hunk at a time.",
    dependencies: ["lucide-react"],
    files: [
      {
        path: "components/patch-review/patch-review.tsx",
        type: "registry:component",
        target: "@components/patch-review.tsx",
      },
      {
        path: "lib/parse-patch/parse-patch.ts",
        type: "registry:lib",
        target: "@lib/parse-patch.ts",
      },
    ],
    categories: ["agents"],
  },
  {
    name: "touched-files",
    type: "registry:component",
    title: "Touched files",
    description:
      "The files an agent read, edited, created and deleted, as a tree.",
    dependencies: ["lucide-react"],
    files: [
      {
        path: "components/touched-files/touched-files.tsx",
        type: "registry:component",
        target: "@components/touched-files.tsx",
      },
    ],
    categories: ["agents"],
  },
  {
    name: "sidebar",
    type: "registry:component",
    title: "Sidebar",
    description:
      "Floating app navigation with a workspace switcher. Folds to icons, opens as a drawer on phones and toggles with Cmd+B.",
    dependencies: ["lucide-react"],
    files: [
      {
        path: "components/sidebar/sidebar.tsx",
        type: "registry:component",
        target: "@components/sidebar.tsx",
      },
    ],
    categories: ["layout"],
  },
  {
    name: "ansi-output",
    type: "registry:component",
    title: "ANSI output",
    description:
      "Terminal output with its colors, links and redrawn lines, as it arrives.",
    dependencies: ["@userspace-dev/ansi"],
    files: [
      {
        path: "components/ansi-output/ansi-output.tsx",
        type: "registry:component",
        target: "@components/ansi-output.tsx",
      },
    ],
    categories: ["developer-tools"],
  },
  {
    name: "terminal",
    type: "registry:component",
    title: "Terminal",
    description:
      "A recorded terminal session, with copyable commands and an optional replay.",
    files: [
      {
        path: "components/terminal/terminal.tsx",
        type: "registry:component",
      },
    ],
    categories: ["developer-tools"],
  },
  {
    name: "diagram",
    type: "registry:component",
    title: "Diagram",
    description:
      "Mermaid diagrams rendered to SVG on the server, in the colors of your theme.",
    dependencies: ["beautiful-mermaid"],
    files: [
      {
        path: "components/diagram/diagram.tsx",
        type: "registry:component",
        target: "@components/diagram.tsx",
      },
      {
        path: "lib/render-diagram/render-diagram.ts",
        type: "registry:lib",
        target: "@lib/render-diagram.ts",
      },
    ],
    categories: ["content"],
  },
  {
    name: "pixel-text",
    type: "registry:component",
    title: "Pixel text",
    description: "Text set in a dot-matrix alphabet, as a single SVG path.",
    registryDependencies: getRegistryItemUrls("pixel-font"),
    files: [
      {
        path: "components/pixel-text/pixel-text.tsx",
        type: "registry:component",
        target: "@components/pixel-text.tsx",
      },
    ],
    categories: ["graphics"],
  },
  {
    name: "isometric-text",
    type: "registry:component",
    title: "Isometric text",
    description:
      "Text extruded into blocks that light up towards the cursor and can be pressed.",
    dependencies: ["motion"],
    registryDependencies: getRegistryItemUrls("pixel-font"),
    files: [
      {
        path: "components/isometric-text/isometric-text.tsx",
        type: "registry:component",
        target: "@components/isometric-text.tsx",
      },
      {
        path: "lib/isometric/isometric.ts",
        type: "registry:lib",
        target: "@lib/isometric.ts",
      },
    ],
    categories: ["graphics"],
  },
]
