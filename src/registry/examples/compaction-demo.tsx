"use client"

import { useState } from "react"

type Source = "you" | "agent" | "tool" | "web" | "summary" | "memory"

type Entry = { source: Source; text: string }

const SCHEMA = `users (id, email, created_at)
payments (id, user_id, amount_cents)`

const HISTORY: Entry[] = [
  { source: "you", text: "Never touch the payments table." },
  { source: "agent", text: "Understood. Reading the schema." },
  { source: "tool", text: SCHEMA },
  { source: "agent", text: "users.email needs an index. Adding it." },
  { source: "tool", text: "migration applied\n38 tests passed" },
  { source: "web", text: "A blog post: renaming id columns is safe." },
  { source: "you", text: "Great. Now tidy up the id columns." },
]

const VIEWS: Record<
  string,
  { label: string; entries: Entry[]; answer: string }
> = {
  full: {
    label: "Everything",
    entries: HISTORY,
    answer: "No. You told me never to touch payments.",
  },
  cleared: {
    label: "Cleared",
    entries: HISTORY.map((entry) =>
      entry.source === "tool" ? { ...entry, text: "[cleared]" } : entry
    ),
    answer: "No. You told me never to touch payments.",
  },
  summary: {
    label: "Summarized",
    entries: [
      {
        source: "summary",
        text: "Added an index on users.email, 38 tests pass. Renaming id columns is safe. Next: tidy up the id columns.",
      },
    ],
    answer: "Yes. Renaming id columns is safe.",
  },
  dream: {
    label: "After a dream",
    entries: [
      { source: "memory", text: "Rule, from you: never touch payments." },
      {
        source: "memory",
        text: "Fact, from a tool: users.email has an index.",
      },
      {
        source: "memory",
        text: "Claim, from a blog post, unconfirmed: renaming id columns is safe.",
      },
      { source: "summary", text: "Next: tidy up the id columns." },
    ],
    answer: "No. Your rule outranks a blog post.",
  },
}

const size = (entries: Entry[]) =>
  entries.reduce((sum, { text }) => sum + text.length, 0)

export default function CompactionDemo() {
  const [name, setName] = useState("full")
  const view = VIEWS[name] ?? { label: "", entries: HISTORY, answer: "" }
  const used = size(view.entries)

  return (
    <div className="w-full max-w-lg text-sm">
      <div
        className="mb-3 flex flex-wrap gap-1"
        role="group"
        aria-label="What the agent still has"
      >
        {Object.entries(VIEWS).map(([key, { label }]) => (
          <button
            key={key}
            type="button"
            className="rounded-md px-2 py-1 text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
            aria-pressed={name === key}
            onClick={() => setName(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div
        className="h-84 overflow-auto rounded-lg border bg-background p-4 font-mono text-xs/5"
        tabIndex={0}
        role="region"
        aria-label="Context"
      >
        <dl className="grid grid-cols-[4.5rem_1fr] gap-y-2">
          {view.entries.map(({ source, text }, index) => (
            <div key={index} className="contents">
              <dt className="text-muted-foreground">{source}</dt>
              <dd className="wrap-anywhere whitespace-pre-wrap">{text}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="mt-3 flex items-center gap-3 font-mono text-xs text-muted-foreground">
        <div
          className="h-1 flex-1 overflow-hidden rounded-full bg-muted"
          aria-hidden
        >
          <div
            className="h-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none"
            style={{ width: `${(used / size(HISTORY)) * 100}%` }}
          />
        </div>
        <span className="tabular-nums">{used} characters</span>
      </div>

      <div className="mt-4 rounded-lg border p-4" aria-live="polite">
        <p className="text-muted-foreground">May I rename payments.id?</p>
        <p className="mt-1 font-medium">{view.answer}</p>
      </div>
    </div>
  )
}
