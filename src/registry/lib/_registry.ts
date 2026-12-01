import type { Registry } from "shadcn/schema"

export const lib: Registry["items"] = [
  {
    name: "pixel-font",
    type: "registry:lib",
    title: "Pixel font",
    description:
      "A 5x7 dot-matrix alphabet that turns text into cells and SVG paths.",
    files: [
      {
        path: "lib/pixel-font/pixel-font.ts",
        type: "registry:lib",
        target: "@lib/pixel-font.ts",
      },
    ],
    categories: ["graphics"],
  },
  {
    name: "reading-time",
    type: "registry:lib",
    title: "Reading time",
    description:
      "Minutes to read a Markdown or MDX document, without counting code.",
    files: [
      {
        path: "lib/reading-time/reading-time.ts",
        type: "registry:lib",
        target: "@lib/reading-time.ts",
      },
    ],
    categories: ["content"],
  },
]
