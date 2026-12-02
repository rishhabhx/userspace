"use client"

import { useState } from "react"

import type { CallField } from "@/registry/components/call-fields"
import { CallFields } from "@/registry/components/call-fields"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

type Beat = { at: number; field: CallField }

/** When each field changes during the made-up call, in milliseconds. */
const BEATS: Beat[] = [
  { at: 600, field: { id: "issue", label: "Issue", status: "listening" } },
  {
    at: 1800,
    field: {
      id: "issue",
      label: "Issue",
      value: "Late delivery",
      source: "it still hasn't shown up",
      confidence: 0.94,
    },
  },
  {
    at: 2600,
    field: { id: "order", label: "Order number", status: "listening" },
  },
  {
    at: 4000,
    field: {
      id: "order",
      label: "Order number",
      value: "481277",
      source: "four eight one two seven seven",
      confidence: 0.88,
    },
  },
  {
    at: 4900,
    field: {
      id: "order",
      label: "Order number",
      value: "481277",
      status: "confirmed",
      source: "yes, that's right",
      confidence: 0.99,
    },
  },
  {
    at: 5600,
    field: { id: "postcode", label: "Postcode", status: "listening" },
  },
  {
    at: 6800,
    field: {
      id: "postcode",
      label: "Postcode",
      value: "SW9 8?",
      status: "unclear",
      source: "S W nine, eight... (line broke up)",
      confidence: 0.41,
    },
  },
  {
    at: 8600,
    field: {
      id: "postcode",
      label: "Postcode",
      value: "SW9 8JD",
      status: "confirmed",
      source: "J for juliet, D for delta",
      confidence: 0.97,
    },
  },
  {
    at: 9400,
    field: {
      id: "callback",
      label: "Text updates to",
      value: "The number calling",
      source: "just text this number",
      confidence: 0.9,
    },
  },
]

const START: CallField[] = [
  { id: "issue", label: "Issue" },
  { id: "order", label: "Order number" },
  { id: "postcode", label: "Postcode" },
  { id: "callback", label: "Text updates to" },
]

/** An illustration, written by hand: no call is taking place. */
export default function CallFieldsDemo() {
  const elapsed = useElapsed(10000)
  const [edits, setEdits] = useState<Record<string, string>>({})

  const fields = START.map((field) => {
    const latest = BEATS.filter(
      (beat) => beat.field.id === field.id && beat.at <= elapsed
    ).at(-1)?.field
    const current = latest ?? field
    const edit = edits[field.id]

    return edit !== undefined
      ? { ...current, value: edit, status: "confirmed" as const }
      : current
  })

  return (
    <CallFields
      className="w-full max-w-lg"
      fields={fields}
      onValueChange={(id, value) =>
        setEdits((current) => ({ ...current, [id]: value }))
      }
    />
  )
}
