import type { Registry } from "shadcn/schema"

/**
 * Components under review. They get a preview in the docs but stay out of
 * registry.json, so nobody can install them yet. To ship one, move its entry
 * to `_registry.ts` and drop `testing` from its doc.
 */
const ITEMS: {
  name: string
  title: string
  description: string
  /** One of `CATEGORIES` in `registry/categories.ts`. */
  category: "voice" | "tools"
  icons?: boolean
}[] = [
  {
    name: "conversation-lanes",
    title: "Conversation lanes",
    description:
      "Who spoke when on a call, with talk-overs and long silences marked.",
    category: "voice",
  },
  {
    name: "live-transcript",
    title: "Live transcript",
    description:
      "What both sides said as it is recognised, with interruptions, tool calls and silences in line.",
    category: "voice",
    icons: true,
  },
  {
    name: "call-handoff",
    title: "Call handoff",
    description:
      "An agent passing a call to a person, with why, what it tells them, and how far it got.",
    category: "voice",
    icons: true,
  },
  {
    name: "call-flow",
    title: "Call flow",
    description:
      "The steps of an agent's script, with the path a call took drawn in.",
    category: "voice",
  },
  {
    name: "tool-approval",
    title: "Tool approval",
    description:
      "An agent asking to run a tool, with what it would touch and input you can change first.",
    category: "tools",
    icons: true,
  },
  {
    name: "tool-call-stream",
    title: "Tool call stream",
    description:
      "A tool call as the model writes it, with arguments filling in, then the result or error.",
    category: "tools",
    icons: true,
  },
  {
    name: "retry-trail",
    title: "Retry trail",
    description:
      "Every attempt at one step, with failures, waits between retries, fallbacks and the result.",
    category: "tools",
    icons: true,
  },
]

export const testing: Registry["items"] = ITEMS.map(
  ({ name, title, description, category, icons }) => ({
    name,
    type: "registry:component",
    title,
    description,
    dependencies: icons ? ["lucide-react"] : undefined,
    files: [
      {
        path: `components/${name}/${name}.tsx`,
        type: "registry:component",
        target: `@components/${name}.tsx`,
      },
    ],
    categories: [category],
    meta: { testing: true },
  })
)
