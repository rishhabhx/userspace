"use client"

import type { OutboundCall } from "@/registry/components/call-board"
import { CallBoard } from "@/registry/components/call-board"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

type Plan = {
  name: string
  number: string
  attempt?: number
  /** Milliseconds of ringing; failed calls never ring. */
  ring: number
  result: "answer" | "voicemail" | "no-answer" | "failed"
  /** Milliseconds on the line once answered, or leaving a message. */
  talk?: number
  note?: string
}

/** Made-up appointment reminders, written by hand. */
const PLANS: Plan[] = [
  {
    name: "Maya Ortiz",
    number: "+1 555 0101",
    ring: 1200,
    result: "answer",
    talk: 2600,
    note: "Confirmed Tue 10:30",
  },
  {
    name: "Tom Becker",
    number: "+1 555 0102",
    ring: 3000,
    result: "no-answer",
  },
  {
    name: "Ana Lima",
    number: "+1 555 0103",
    ring: 800,
    result: "answer",
    talk: 3400,
    note: "Moved to Thu 14:00",
  },
  {
    name: "Sam Okafor",
    number: "+1 555 0104",
    ring: 2400,
    result: "voicemail",
    talk: 1400,
    note: "Left a message",
  },
  {
    name: "Lena Fischer",
    number: "+1 555 0105",
    ring: 0,
    result: "failed",
    note: "Number not in service",
  },
  {
    name: "Ravi Nair",
    number: "+1 555 0106",
    ring: 1000,
    result: "answer",
    talk: 2200,
    note: "Confirmed Wed 9:00",
  },
  {
    name: "Chloe Martin",
    number: "+1 555 0107",
    ring: 1600,
    result: "answer",
    talk: 3000,
    note: "Cancelled, will rebook",
  },
  {
    name: "Jonas Berg",
    number: "+1 555 0108",
    attempt: 2,
    ring: 3000,
    result: "no-answer",
    note: "No answer twice",
  },
  {
    name: "Iris Tan",
    number: "+1 555 0109",
    ring: 700,
    result: "answer",
    talk: 2400,
    note: "Confirmed Fri 11:15",
  },
  {
    name: "Omar Haddad",
    number: "+1 555 0110",
    ring: 2600,
    result: "voicemail",
    talk: 1200,
    note: "Left a message",
  },
  {
    name: "Ellie Grant",
    number: "+1 555 0111",
    ring: 900,
    result: "answer",
    talk: 2000,
    note: "Confirmed Mon 16:45",
  },
  {
    name: "Pablo Ruiz",
    number: "+1 555 0112",
    ring: 1300,
    result: "answer",
    talk: 2800,
    note: "Wants a call back at 5",
  },
]

const LINES = 3
const DIAL_MS = 600
/** The demo runs twenty times faster than a real call. */
const SPEED = 20

type Slot = Plan & { id: string; start: number; answered: number; end: number }

/** Each call takes the first free line, in order. */
const SLOTS: Slot[] = (() => {
  const free = Array.from({ length: LINES }, () => 400)

  return PLANS.map((plan, index) => {
    const line = free.indexOf(Math.min(...free))
    const start = free[line]!
    const answered = start + DIAL_MS + plan.ring
    const end = answered + (plan.talk ?? 0)
    free[line] = end + 300
    return { ...plan, id: String(index), start, answered, end }
  })
})()

const END = Math.max(...SLOTS.map((slot) => slot.end)) + 400

export default function CallBoardDemo() {
  const elapsed = useElapsed(END)

  return (
    <CallBoard
      className="w-full max-w-2xl"
      label="Reminder calls"
      lines={LINES}
      calls={SLOTS.map((slot) => callAt(slot, elapsed))}
    />
  )
}

function callAt(slot: Slot, elapsed: number): OutboundCall {
  const call: OutboundCall = {
    id: slot.id,
    name: slot.name,
    number: slot.number,
    status: "queued",
    attempt: slot.attempt ?? 1,
    maxAttempts: 2,
  }

  if (elapsed < slot.start) return call
  if (elapsed < slot.start + DIAL_MS) return { ...call, status: "dialing" }
  if (slot.result === "failed")
    return { ...call, status: "failed", note: slot.note }
  if (elapsed < slot.answered) return { ...call, status: "ringing" }
  if (slot.result === "no-answer")
    return { ...call, status: "no-answer", note: slot.note }

  const talked = Math.min(elapsed, slot.end) - slot.answered

  if (slot.result === "voicemail") {
    return elapsed < slot.end
      ? { ...call, status: "voicemail", note: "Leaving a message" }
      : { ...call, status: "voicemail", note: slot.note }
  }

  return elapsed < slot.end
    ? { ...call, status: "in-call", duration: talked * SPEED }
    : { ...call, status: "done", duration: talked * SPEED, note: slot.note }
}
