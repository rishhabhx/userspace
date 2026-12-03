"use client"

import type { ToolCallStreamOptions } from "@/registry/components/tool-call-stream"
import { ToolCallStream } from "@/registry/components/tool-call-stream"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

const ARGS = JSON.stringify(
  {
    order_id: "481277",
    include: ["tracking", "items"],
    postcode: "SW9 8JD",
  },
  null,
  2
)

/** Made-up data, written by hand. */
const RESULT = {
  status: "lost",
  carrier: "Parcelway",
  last_scan: "2 Dec, 18:04, Croydon depot",
  refund_eligible: true,
}

/** When each step of the made-up call starts, in milliseconds. */
const WRITTEN = 2400
const TIMED_OUT = 5000
const RETRIED = 6000
const ANSWERED = 7300

export default function ToolCallStreamDemo() {
  const elapsed = useElapsed(ANSWERED + 200, 50)

  return (
    <ToolCallStream
      className="w-full max-w-lg"
      name="lookup_order"
      maxAttempts={3}
      {...stateAt(elapsed)}
    />
  )
}

function stateAt(
  elapsed: number
): Pick<
  ToolCallStreamOptions,
  "args" | "status" | "attempt" | "error" | "result" | "duration"
> {
  if (elapsed < WRITTEN) {
    const length = Math.floor((elapsed / WRITTEN) * ARGS.length)
    return { args: ARGS.slice(0, length), status: "streaming", attempt: 1 }
  }
  if (elapsed < TIMED_OUT) {
    return { args: ARGS, status: "running", attempt: 1 }
  }
  if (elapsed < RETRIED) {
    return {
      args: ARGS,
      status: "failed",
      attempt: 1,
      error: "Timed out after 2.5s",
      duration: TIMED_OUT - WRITTEN,
    }
  }
  if (elapsed < ANSWERED) {
    return { args: ARGS, status: "running", attempt: 2 }
  }
  return {
    args: ARGS,
    status: "done",
    attempt: 2,
    result: RESULT,
    duration: ANSWERED - RETRIED,
  }
}
