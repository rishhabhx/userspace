"use client"

import { useEffect, useState } from "react"

import type { AgentNode, AgentStatus } from "@/registry/components/agent-tree"
import { AgentTree } from "@/registry/components/agent-tree"

type Plan = {
  id: string
  name: string
  task: string
  /** Milliseconds after the lead agent starts. */
  start: number
  end: number
  outcome: Extract<AgentStatus, "done" | "failed">
  /** Shown one after another while it runs. */
  activities: string[]
  children?: Plan[]
}

const PLAN: Plan = {
  id: "lead",
  name: "lead",
  task: "Fix the flaky checkout test",
  start: 0,
  end: 9600,
  outcome: "done",
  activities: ["planning", "waiting for subagents", "writing the summary"],
  children: [
    {
      id: "find",
      name: "find",
      task: "Find the test that flakes",
      start: 300,
      end: 2100,
      outcome: "done",
      activities: [
        "running the suite 20 times",
        "checkout.spec.ts failed 3 of 20",
      ],
    },
    {
      id: "repro",
      name: "repro",
      task: "Reproduce it locally",
      start: 300,
      end: 2800,
      outcome: "failed",
      activities: ["installing browsers", "no display in the sandbox"],
    },
    {
      id: "logs",
      name: "logs",
      task: "Read the CI logs",
      start: 2100,
      end: 5200,
      outcome: "done",
      activities: [
        "downloading run 4812",
        "reading job checkout-e2e",
        "found a timeout in the payment mock",
      ],
    },
    {
      id: "fix",
      name: "fix",
      task: "Write the fix",
      start: 5200,
      end: 9200,
      outcome: "done",
      activities: ["editing tests/checkout.spec.ts", "waiting for tests"],
      children: [
        {
          id: "verify",
          name: "verify",
          task: "Run the test 50 times",
          start: 6800,
          end: 9000,
          outcome: "done",
          activities: ["12 of 50 passed", "31 of 50 passed", "50 of 50 passed"],
        },
      ],
    },
  ],
}

/** An illustration, written by hand: no agents are running. */
export default function AgentTreeDemo() {
  const elapsed = useElapsed(PLAN.end)

  return <AgentTree className="w-full max-w-lg" root={toNode(PLAN, elapsed)} />
}

function toNode(plan: Plan, elapsed: number): AgentNode {
  const status: AgentStatus =
    elapsed < plan.start
      ? "queued"
      : elapsed < plan.end
        ? "running"
        : plan.outcome
  const ran = Math.max(0, Math.min(elapsed, plan.end) - plan.start)
  const share = ran / (plan.end - plan.start)

  return {
    id: plan.id,
    name: plan.name,
    task: plan.task,
    status,
    activity:
      plan.activities[
        Math.min(
          plan.activities.length - 1,
          Math.floor(share * plan.activities.length)
        )
      ],
    elapsed: status === "queued" ? undefined : ran,
    tokens: status === "queued" ? undefined : Math.round(ran * 2.4),
    children: plan.children?.map((child) => toNode(child, elapsed)),
  }
}

/** Milliseconds since mount, up to `end`; at once when motion is reduced. */
function useElapsed(end: number) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const request = requestAnimationFrame(() => setElapsed(end))
      return () => cancelAnimationFrame(request)
    }

    const startedAt = performance.now()
    const interval = setInterval(() => {
      const next = Math.min(end, performance.now() - startedAt)
      setElapsed(next)
      if (next >= end) clearInterval(interval)
    }, 100)

    return () => clearInterval(interval)
  }, [end])

  return elapsed
}
