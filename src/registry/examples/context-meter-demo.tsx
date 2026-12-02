"use client"

import { useId, useState } from "react"

import { ContextMeter } from "@/registry/components/context-meter"

/** Thousands of tokens at the end of each turn, and what happened in it. */
const TURNS: { messages: number; results: number; note?: string }[] = [
  { messages: 3, results: 9, note: "The task starts." },
  { messages: 9, results: 31 },
  { messages: 16, results: 64 },
  {
    messages: 22,
    results: 14,
    note: "Past 100k, so the oldest tool results were cleared.",
  },
  { messages: 45, results: 40 },
  {
    messages: 70,
    results: 14,
    note: "Cleared again, but the conversation keeps growing.",
  },
  {
    messages: 128,
    results: 14,
    note: "Past 150k, even with tool results cleared.",
  },
  {
    messages: 5,
    results: 14,
    note: "Compacted: a summary replaced the conversation.",
  },
]

/** An illustration with made-up numbers and the default thresholds of Claude. */
export default function ContextMeterDemo() {
  const [turn, setTurn] = useState(3)
  const id = useId()
  const { messages, results, note } = TURNS[turn - 1]

  return (
    <div className="w-full max-w-lg">
      <ContextMeter
        limit={200_000}
        parts={[
          { label: "System prompt", tokens: 3000 },
          { label: "Tools", tokens: 8000 },
          { label: "Memory files", tokens: 2000 },
          {
            label: turn === TURNS.length ? "Summary" : "Messages",
            tokens: messages * 1000,
          },
          { label: "Tool results", tokens: results * 1000 },
        ]}
        marks={[
          { at: 100_000, label: "clear tool results" },
          { at: 150_000, label: "compact" },
        ]}
      />

      <div className="mt-5 flex items-center gap-3">
        <label htmlFor={id} className="shrink-0 font-mono text-xs">
          Turn {turn}
        </label>
        <input
          id={id}
          type="range"
          min={1}
          max={TURNS.length}
          value={turn}
          onChange={(event) => setTurn(Number(event.target.value))}
          className="flex-1 accent-foreground"
        />
      </div>
      <p className="mt-2 h-5 text-sm text-muted-foreground" aria-live="polite">
        {note}
      </p>
    </div>
  )
}
