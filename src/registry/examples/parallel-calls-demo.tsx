"use client"

import type { ParallelCall } from "@/registry/components/parallel-calls"
import { ParallelCalls } from "@/registry/components/parallel-calls"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

type Plan = Omit<ParallelCall, "status" | "end"> & {
  start: number
  end: number
  failed?: boolean
}

/** Made-up timings and results, written by hand. */
const PLANS: Plan[] = [
  {
    id: "order",
    name: "lookup_order",
    detail: "481277",
    start: 0,
    end: 1400,
    note: "Shipped 24 Nov",
  },
  {
    id: "tracking",
    name: "get_tracking",
    detail: "Parcelway",
    start: 80,
    end: 3900,
    note: "Marked lost",
  },
  {
    id: "customer",
    name: "find_customer",
    detail: "+1 555 0142",
    start: 150,
    end: 900,
    note: "Jordan Lee, since 2021",
  },
  {
    id: "policy",
    name: "refund_policy",
    detail: "Lost parcels",
    start: 220,
    end: 2300,
    note: "Full refund or resend",
  },
  {
    id: "tickets",
    name: "search_tickets",
    detail: "Open, this customer",
    start: 300,
    end: 5000,
    failed: true,
    note: "503 from the helpdesk",
  },
]

const END = Math.max(...PLANS.map((plan) => plan.end))

export default function ParallelCallsDemo() {
  const elapsed = useElapsed(END + 600)

  const calls: ParallelCall[] = PLANS.map(({ failed, end, note, ...plan }) => {
    if (elapsed < plan.start) return { ...plan, status: "queued" }
    if (elapsed < end) return { ...plan, status: "running" }
    return { ...plan, end, note, status: failed ? "failed" : "done" }
  })

  return (
    <ParallelCalls
      className="w-full max-w-2xl"
      calls={calls}
      now={Math.min(elapsed, END)}
      merge={{ label: "Answer the caller", detail: "With what came back" }}
    />
  )
}
