"use client"

import type { Attempt } from "@/registry/components/retry-trail"
import { RetryTrail } from "@/registry/components/retry-trail"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

type Plan = {
  id: string
  target: string
  fallback?: boolean
  /** Milliseconds from the start of the demo. */
  waitFrom: number
  runFrom: number
  doneAt: number
  error?: string
}

/** Made-up attempts, written by hand. */
const PLANS: Plan[] = [
  {
    id: "1",
    target: "Primary model, us-east",
    waitFrom: 0,
    runFrom: 0,
    doneAt: 2000,
    error: "Timed out after 2s",
  },
  {
    id: "2",
    target: "Primary model, us-east",
    waitFrom: 2000,
    runFrom: 3000,
    doneAt: 3400,
    error: "429 rate limited",
  },
  {
    id: "3",
    target: "Backup model, eu-west",
    fallback: true,
    waitFrom: 3400,
    runFrom: 3900,
    doneAt: 5100,
  },
]

const END = PLANS.at(-1)!.doneAt

export default function RetryTrailDemo() {
  const elapsed = useElapsed(END + 300)

  const attempts = PLANS.filter((plan) => plan.waitFrom <= elapsed).map(
    (plan): Attempt => {
      const base = {
        id: plan.id,
        target: plan.target,
        fallback: plan.fallback,
        backoff: plan.runFrom - plan.waitFrom || undefined,
      }

      if (elapsed < plan.runFrom) {
        return {
          ...base,
          status: "waiting",
          backoffLeft: plan.runFrom - elapsed,
        }
      }
      if (elapsed < plan.doneAt) {
        return { ...base, status: "running", ms: elapsed - plan.runFrom }
      }
      return {
        ...base,
        status: plan.error ? "failed" : "succeeded",
        error: plan.error,
        ms: plan.doneAt - plan.runFrom,
      }
    }
  )

  return <RetryTrail className="w-full max-w-lg" attempts={attempts} />
}
