import type { Registry } from "shadcn/schema"

/**
 * Universal items install into any project, with or without React or a
 * `components.json`. Every file needs an explicit target.
 */
export const items: Registry["items"] = [
  {
    name: "gitattributes",
    type: "registry:item",
    title: "Git attributes",
    description:
      "Keeps line endings consistent across Windows, macOS and Linux.",
    files: [
      {
        path: "items/gitattributes/gitattributes.txt",
        type: "registry:file",
        target: "~/.gitattributes",
      },
    ],
    categories: ["config"],
  },
]
