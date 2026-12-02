"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export type OutboundStatus =
  | "queued"
  | "dialing"
  | "ringing"
  | "in-call"
  | "voicemail"
  | "no-answer"
  | "failed"
  | "done"

export type OutboundCall = {
  id: string
  name: string
  number?: string
  status: OutboundStatus
  /** Which try this is, from 1. */
  attempt?: number
  maxAttempts?: number
  /** Milliseconds on the call so far, or in total once over. */
  duration?: number
  /** Such as the outcome, or why it failed. */
  note?: string
}

export type CallBoardFilter = "all" | "active" | "finished" | "retry"

export type CallBoardOptions = {
  calls: OutboundCall[]
  /** How many calls can run at once. */
  lines?: number
  defaultFilter?: CallBoardFilter
  label?: string
  className?: string
}

const STATUS: Record<OutboundStatus, { label: string; dot: string }> = {
  queued: { label: "Queued", dot: "border border-muted-foreground/50" },
  dialing: { label: "Dialing", dot: "bg-sky-500 motion-safe:animate-pulse" },
  ringing: { label: "Ringing", dot: "bg-amber-500 motion-safe:animate-pulse" },
  "in-call": {
    label: "In call",
    dot: "bg-emerald-500 motion-safe:animate-pulse",
  },
  voicemail: { label: "Voicemail", dot: "bg-amber-500" },
  "no-answer": { label: "No answer", dot: "bg-muted-foreground/60" },
  failed: { label: "Failed", dot: "bg-red-500" },
  done: { label: "Done", dot: "bg-emerald-500" },
}

/** Order of the segments in the progress bar. */
const BAR: { group: CallGroup; className: string }[] = [
  { group: "finished", className: "bg-foreground" },
  { group: "retry", className: "bg-amber-500" },
  { group: "active", className: "bg-foreground/40" },
]

const FILTERS: { value: CallBoardFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "On the line" },
  { value: "finished", label: "Finished" },
  { value: "retry", label: "To retry" },
]

type CallGroup = "queued" | "active" | "finished" | "retry"

/** A batch of outbound calls an agent is working through. */
export function CallBoard({
  calls,
  lines,
  defaultFilter = "all",
  label = "Outbound calls",
  className,
}: CallBoardOptions) {
  const [filter, setFilter] = React.useState(defaultFilter)
  const counts = countGroups(calls)
  const shown =
    filter === "all" ? calls : calls.filter((call) => groupOf(call) === filter)

  return (
    <section
      data-slot="call-board"
      aria-label={label}
      className={cn("flex flex-col gap-3 text-sm", className)}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-medium">{label}</span>
        <span className="flex gap-3 font-mono text-xs text-muted-foreground tabular-nums">
          <span>
            {counts.finished} of {calls.length} finished
          </span>
          {lines !== undefined && (
            <span>
              {counts.active} of {lines} lines busy
            </span>
          )}
        </span>
      </header>

      <div
        role="img"
        aria-label={`${counts.finished} finished, ${counts.retry} to retry, ${counts.active} on the line, ${counts.queued} queued`}
        className="flex h-1.5 overflow-hidden rounded-full bg-muted"
      >
        {BAR.map(({ group, className: tone }) => (
          <span
            key={group}
            className={cn(
              "h-full transition-[width] duration-300 ease-out motion-reduce:transition-none",
              tone
            )}
            style={{
              width: `${(counts[group] / Math.max(calls.length, 1)) * 100}%`,
            }}
          />
        ))}
      </div>

      <div role="group" aria-label="Show" className="flex flex-wrap gap-1">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className="inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 aria-pressed:bg-accent aria-pressed:text-accent-foreground"
          >
            {option.label}
            <span className="font-mono tabular-nums">
              {option.value === "all" ? calls.length : counts[option.value]}
            </span>
          </button>
        ))}
      </div>

      <ul className="m-0 flex list-none flex-col divide-y rounded-lg border p-0">
        {shown.map((call) => (
          <li
            key={call.id}
            className="grid grid-cols-[minmax(0,1fr)_7rem_3rem_3.5rem] items-center gap-3 px-3 py-2 max-sm:grid-cols-[minmax(0,1fr)_auto]"
          >
            <span className="grid min-w-0 leading-tight">
              <span className="truncate font-medium">{call.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {call.note ?? call.number}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs">
              <span
                aria-hidden
                className={cn(
                  "size-1.5 shrink-0 rounded-full",
                  STATUS[call.status].dot
                )}
              />
              {STATUS[call.status].label}
            </span>
            <span className="text-right font-mono text-xs text-muted-foreground tabular-nums max-sm:hidden">
              {call.attempt !== undefined && (
                <>
                  <span className="sr-only">Attempt </span>
                  {call.attempt}
                  {call.maxAttempts !== undefined && `/${call.maxAttempts}`}
                </>
              )}
            </span>
            <span className="text-right font-mono text-xs text-muted-foreground tabular-nums max-sm:hidden">
              {call.duration !== undefined && formatClock(call.duration)}
            </span>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-3 py-6 text-center text-xs text-muted-foreground">
            No calls here.
          </li>
        )}
      </ul>
    </section>
  )
}

/** Which filter a call falls under; voicemail and no answer are worth another try. */
export function groupOf(
  call: Pick<OutboundCall, "status" | "attempt" | "maxAttempts">
): CallGroup {
  switch (call.status) {
    case "queued":
      return "queued"
    case "dialing":
    case "ringing":
    case "in-call":
      return "active"
    case "voicemail":
    case "no-answer":
      return call.maxAttempts !== undefined &&
        (call.attempt ?? 1) >= call.maxAttempts
        ? "finished"
        : "retry"
    case "failed":
    case "done":
      return "finished"
  }
}

export function countGroups(calls: OutboundCall[]) {
  const counts: Record<CallGroup, number> = {
    queued: 0,
    active: 0,
    finished: 0,
    retry: 0,
  }

  for (const call of calls) {
    counts[groupOf(call)] += 1
  }

  return counts
}

export function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}
