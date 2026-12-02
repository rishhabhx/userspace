"use client"

import { useState } from "react"

import type { CallOutcomeOptions } from "@/registry/components/call-outcome"
import { CallOutcome } from "@/registry/components/call-outcome"

/** Made-up calls, written by hand. */
const EXAMPLES: Record<string, CallOutcomeOptions> = {
  booked: {
    outcome: "booked",
    summary:
      "Jordan booked a boiler service for next week and asked for a reminder the day before.",
    details: [
      { label: "Appointment", value: "Thu 11 Dec, 9:00 to 11:00" },
      { label: "Address", value: "14 Elm Row, SW9 8JD" },
      { label: "Engineer", value: "Sam" },
      { label: "Price quoted", value: "89 GBP" },
    ],
    followUps: [
      { id: "reminder", text: "Text a reminder", due: "Wed 10 Dec" },
      { id: "parts", text: "Check the part is in stock", due: "Tomorrow" },
    ],
    duration: 194000,
    endedAt: "Today, 14:32",
  },
  escalated: {
    outcome: "escalated",
    summary:
      "The order was marked lost by the courier. The caller wanted a refund above Ava's limit, so the call went to billing.",
    details: [
      { label: "Order", value: "481277" },
      { label: "Handed to", value: "Priya Shah, billing" },
    ],
    followUps: [
      {
        id: "refund",
        text: "Confirm the refund by email",
        due: "Today",
        done: true,
      },
      { id: "courier", text: "Open a claim with the courier", due: "Tomorrow" },
    ],
    duration: 402000,
    endedAt: "Today, 11:05",
  },
  voicemail: {
    outcome: "voicemail",
    summary:
      "Nobody picked up. Ava left a message about the overdue invoice and the number to call back.",
    followUps: [{ id: "retry", text: "Call again", due: "Tomorrow, 10:00" }],
    duration: 41000,
    endedAt: "Today, 09:12",
  },
}

export default function CallOutcomeDemo() {
  const [shown, setShown] = useState("booked")

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div role="group" aria-label="Example" className="flex gap-1">
        {Object.keys(EXAMPLES).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={shown === key}
            onClick={() => setShown(key)}
            className="h-7 rounded-md px-2 text-xs text-muted-foreground capitalize outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
          >
            {key}
          </button>
        ))}
      </div>
      <CallOutcome key={shown} {...EXAMPLES[shown]!} />
    </div>
  )
}
