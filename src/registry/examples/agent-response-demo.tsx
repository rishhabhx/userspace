"use client"

import { useEffect, useState } from "react"

import type { StepStatus } from "@/registry/components/agent-response"
import {
  AgentAnswer,
  AgentQuery,
  AgentResponse,
  AgentSearch,
  AgentSteps,
  AgentThinking,
  AgentToolCall,
} from "@/registry/components/agent-response"

const QUERY = "Why do our retries hammer the API after an outage?"

const FIRST_THOUGHT =
  "They mean the retry logic in our HTTP client. Retries that pile up after an outage usually come from clients that all wait the same amount of time. I'll find our retry code first, then check what the usual fix is."

const SECOND_THOUGHT =
  "Every client waits exactly base × 2^attempt, so they all retry at the same moments and reach the API together. Randomness in the delay, called jitter, spreads them out."

const ANSWER =
  "Every client retries on the same schedule. `retry.ts` waits exactly `base * 2 ** attempt`, so after an outage all of them come back at the same moments. Add jitter: wait a random time up to that delay, `Math.random() * base * 2 ** attempt`. The retries then spread out instead of arriving in waves."

const RETRY_SOURCE = `const delay = base * 2 ** attempt
await sleep(delay)`

/** Start and end of each step, in milliseconds after the question. */
const TIMELINE = {
  firstThought: [400, 3200],
  files: [3200, 4100],
  web: [4100, 5300],
  read: [5300, 5900],
  secondThought: [5900, 8100],
  answer: [8100, 10_600],
} as const

type Phase = keyof typeof TIMELINE

/** An illustration, written by hand: no model is called. */
export default function AgentResponseDemo() {
  const elapsed = useElapsed(TIMELINE.answer[1])

  const status = (phase: Phase): StepStatus =>
    elapsed < TIMELINE[phase][1] ? "running" : "done"
  const started = (phase: Phase) => elapsed >= TIMELINE[phase][0]
  const duration = (phase: Phase) => TIMELINE[phase][1] - TIMELINE[phase][0]
  const reveal = (phase: Phase, text: string) => {
    const [start, end] = TIMELINE[phase]
    const share = Math.min(1, (elapsed - start) / (end - start))
    return text.slice(0, Math.ceil(share * text.length))
  }

  return (
    <AgentResponse className="w-full max-w-lg" aria-label="Agent response">
      <AgentQuery>{QUERY}</AgentQuery>

      <AgentSteps>
        {started("firstThought") && (
          <AgentThinking
            status={status("firstThought")}
            duration={duration("firstThought")}
          >
            {reveal("firstThought", FIRST_THOUGHT)}
          </AgentThinking>
        )}

        {started("files") && (
          <AgentSearch
            source="files"
            query="retry"
            status={status("files")}
            duration={duration("files")}
            results={[
              {
                title: "src/http/retry.ts",
                meta: "line 18",
                snippet: "const delay = base * 2 ** attempt",
              },
              {
                title: "src/http/client.ts",
                meta: "line 44",
                snippet:
                  "return retry(() => fetchOnce(request), { attempts: 5 })",
              },
            ]}
          />
        )}

        {started("web") && (
          <AgentSearch
            source="web"
            query="exponential backoff jitter"
            status={status("web")}
            duration={duration("web")}
            results={[
              {
                title: "Exponential Backoff And Jitter",
                href: "https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/",
                meta: "aws.amazon.com",
              },
              {
                title: "Timeouts, retries and backoff with jitter",
                href: "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
                meta: "aws.amazon.com",
              },
            ]}
          />
        )}

        {started("read") && (
          <AgentToolCall
            name="read_file"
            status={status("read")}
            duration={duration("read")}
            input={{ path: "src/http/retry.ts", lines: "18-19" }}
            output={RETRY_SOURCE}
          />
        )}

        {started("secondThought") && (
          <AgentThinking
            status={status("secondThought")}
            duration={duration("secondThought")}
          >
            {reveal("secondThought", SECOND_THOUGHT)}
          </AgentThinking>
        )}
      </AgentSteps>

      {started("answer") && (
        <AgentAnswer>{withCode(reveal("answer", ANSWER))}</AgentAnswer>
      )}
    </AgentResponse>
  )
}

/** Text between backticks becomes code, also while it is still arriving. */
function withCode(text: string) {
  return text.split("`").map((part, index) =>
    index % 2 ? (
      <code
        key={index}
        className="rounded bg-muted px-1 py-0.5 font-mono text-[0.9em]"
      >
        {part}
      </code>
    ) : (
      part
    )
  )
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
    }, 50)

    return () => clearInterval(interval)
  }, [end])

  return elapsed
}
