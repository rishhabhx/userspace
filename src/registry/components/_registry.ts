import { getRegistryItemUrls } from "@/utils/registry"
import type { Registry } from "shadcn/schema"

export const components: Registry["items"] = [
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
