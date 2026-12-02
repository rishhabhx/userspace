"use client"

import type { FlowStep } from "@/registry/components/call-flow"
import { CallFlow } from "@/registry/components/call-flow"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

/** A made-up support script, written by hand. */
const STEPS: FlowStep[] = [
  { id: "greet", label: "Greet", next: ["verify"] },
  {
    id: "verify",
    label: "Verify caller",
    detail: "Name and postcode",
    next: ["order", "billing"],
  },
  { id: "order", label: "Look up order", next: ["resolve", "handoff"] },
  { id: "billing", label: "Billing question", next: ["resolve", "handoff"] },
  {
    id: "resolve",
    label: "Resolve",
    detail: "Rebook or refund",
    next: ["wrap", "order"],
  },
  { id: "handoff", label: "Hand to a person", next: ["wrap"] },
  { id: "wrap", label: "Wrap up", next: [] },
]

const PATH = ["greet", "verify", "order", "resolve", "wrap"]
const STEP_MS = 1300

export default function CallFlowDemo() {
  const elapsed = useElapsed(PATH.length * STEP_MS)
  const taken = Math.min(PATH.length, Math.floor(elapsed / STEP_MS) + 1)

  return (
    <CallFlow
      className="w-full max-w-xl"
      steps={STEPS}
      path={PATH.slice(0, taken)}
      done={elapsed >= PATH.length * STEP_MS}
    />
  )
}
