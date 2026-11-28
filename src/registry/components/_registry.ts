import type { Registry } from "shadcn/schema"

export const components: Registry["items"] = [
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
]
