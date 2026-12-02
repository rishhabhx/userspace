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
]
