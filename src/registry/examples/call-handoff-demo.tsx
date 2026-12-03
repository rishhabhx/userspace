"use client"

import type { HandoffStatus } from "@/registry/components/call-handoff"
import { CallHandoff } from "@/registry/components/call-handoff"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

/** When the made-up handoff reaches each step, in milliseconds. */
const STEPS: [number, HandoffStatus][] = [
  [0, "requested"],
  [1400, "ringing"],
  [4200, "briefing"],
  [7400, "connected"],
]

/** An illustration, written by hand: no call is taking place. */
export default function CallHandoffDemo() {
  const elapsed = useElapsed(8000)
  const status = STEPS.filter(([at]) => at <= elapsed).at(-1)![1]

  return (
    <CallHandoff
      className="w-full max-w-md"
      from="Ava"
      to={{ name: "Priya Shah", team: "Billing team" }}
      mode="warm"
      status={status}
      waited={Math.min(elapsed, 7400)}
      reason="The caller wants a refund above what Ava can approve."
      notes={[
        "Order 481277, two weeks late, now marked lost by the courier",
        "Asked for a full refund rather than a replacement",
        "Calm, but has called twice before about this order",
      ]}
      onCancel={() => {}}
    />
  )
}
