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
  icons?: boolean
}[] = [
  {
    name: "conversation-lanes",
    title: "Conversation lanes",
    description:
      "Who spoke when on a call, with talk-overs and long silences marked.",
  },
  {
    name: "turn-latency",
    title: "Turn latency",
    description:
      "How long a voice agent took to answer each turn, split into the steps it takes.",
  },
  {
    name: "call-console",
    title: "Call console",
    description:
      "A live call between a caller and a voice agent, with the controls to steer it.",
    icons: true,
  },
  {
    name: "live-transcript",
    title: "Live transcript",
    description:
      "What both sides said as it is recognised, with interruptions, tool calls and silences in line.",
    icons: true,
  },
  {
    name: "call-fields",
    title: "Call fields",
    description:
      "The details an agent needs from a call, filling in as it hears them.",
    icons: true,
  },
  {
    name: "call-handoff",
    title: "Call handoff",
    description:
      "An agent passing a call to a person, with why, what it tells them, and how far it got.",
    icons: true,
  },
  {
    name: "call-outcome",
    title: "Call outcome",
    description:
      "What a call came to, with the result, the details captured and what happens next.",
    icons: true,
  },
  {
    name: "call-flow",
    title: "Call flow",
    description:
      "The steps of an agent's script, with the path a call took drawn in.",
  },
  {
    name: "call-board",
    title: "Call board",
    description: "A batch of outbound calls an agent is working through.",
  },
  {
    name: "talk-balance",
    title: "Talk balance",
    description:
      "How a call is shared, with who talks, how much silence, and who cuts in.",
  },
  {
    name: "tool-approval",
    title: "Tool approval",
    description:
      "An agent asking to run a tool, with what it would touch and input you can change first.",
    icons: true,
  },
  {
    name: "tool-call-stream",
    title: "Tool call stream",
    description:
      "A tool call as the model writes it, with arguments filling in, then the result or error.",
    icons: true,
  },
  {
    name: "parallel-calls",
    title: "Parallel calls",
    description:
      "Tool calls running at once, which finished first, and the step that waits for them.",
    icons: true,
  },
  {
    name: "tool-servers",
    title: "Tool servers",
    description:
      "Connected tool servers, their tools and inputs, and how each last call went.",
    icons: true,
  },
  {
    name: "retry-trail",
    title: "Retry trail",
    description:
      "Every attempt at one step, with failures, waits between retries, fallbacks and the result.",
    icons: true,
  },
]

export const testing: Registry["items"] = ITEMS.map(
  ({ name, title, description, icons }) => ({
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
    categories: ["agents"],
    meta: { testing: true },
  })
)
