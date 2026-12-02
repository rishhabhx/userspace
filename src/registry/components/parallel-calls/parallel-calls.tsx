import * as React from "react"
import {
  BanIcon,
  CheckIcon,
  CircleDashedIcon,
  LoaderIcon,
  MergeIcon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type ParallelCallStatus =
  | "queued"
  | "running"
  | "done"
  | "failed"
  | "cancelled"

export type ParallelCall = {
  id: string
  name: string
  detail?: string
  status: ParallelCallStatus
  /** Milliseconds from when the batch started. */
  start?: number
  /** Leave out while it runs. */
  end?: number
  /** A short result or error. */
  note?: string
}

export type ParallelCallsOptions = {
  calls: ParallelCall[]
  /** Milliseconds since the batch started; running calls extend to here. */
  now: number
  /** The step that waits for every call, such as combining the results. */
  merge?: { label: string; detail?: string }
  label?: string
  className?: string
}

const ICONS: Record<ParallelCallStatus, React.ReactNode> = {
  queued: <CircleDashedIcon className="text-muted-foreground" />,
  running: <LoaderIcon className="motion-safe:animate-spin" />,
  done: <CheckIcon className="text-emerald-500" />,
  failed: <XIcon className="text-red-500" />,
  cancelled: <BanIcon className="text-muted-foreground" />,
}

/**
 * Tool calls that run at the same time: each one's span, which finished
 * first, which failed, and the step that waits for them all.
 */
export function ParallelCalls({
  calls,
  now,
  merge,
  label = "Parallel calls",
  className,
}: ParallelCallsOptions) {
  const order = finishOrder(calls)
  const summary = summarizeCalls(calls)
  const settled = summary.running + summary.queued === 0
  const total = Math.max(now, ...calls.map((call) => call.end ?? 0), 1)
  const at = (ms: number) => `${(ms / total) * 100}%`

  return (
    <section
      data-slot="parallel-calls"
      aria-label={label}
      className={cn("flex flex-col gap-3 text-sm", className)}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-medium">{label}</span>
        <span className="flex gap-3 font-mono text-xs text-muted-foreground tabular-nums">
          <span>{summary.done} done</span>
          {summary.failed > 0 && (
            <span className="text-red-600 dark:text-red-400">
              {summary.failed} failed
            </span>
          )}
          {summary.running > 0 && <span>{summary.running} running</span>}
          <span>{formatMs(now)}</span>
        </span>
      </header>

      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {calls.map((call) => {
          const start = call.start ?? 0
          const end = call.end ?? (call.status === "running" ? now : start)
          const rank = order.get(call.id)

          return (
            <li
              key={call.id}
              className={cn(
                "grid grid-cols-[1rem_minmax(0,12rem)_1fr_4rem] items-center gap-3 rounded-md border bg-card px-2.5 py-2 max-sm:grid-cols-[1rem_minmax(0,1fr)_4rem]",
                call.status === "failed" && "border-red-500/40"
              )}
            >
              <span aria-hidden className="flex [&_svg]:size-3.5">
                {ICONS[call.status]}
              </span>
              <span className="grid min-w-0 leading-tight">
                <span className="truncate font-mono text-xs font-medium">
                  {call.name}
                  <span className="sr-only">, {call.status}</span>
                </span>
                {(call.note ?? call.detail) && (
                  <span
                    className={cn(
                      "truncate text-xs",
                      call.status === "failed"
                        ? "text-red-600 dark:text-red-400"
                        : "text-muted-foreground"
                    )}
                  >
                    {call.note ?? call.detail}
                  </span>
                )}
              </span>
              <span
                aria-hidden
                className="relative h-1.5 rounded-full bg-muted max-sm:hidden"
              >
                {call.status !== "queued" && (
                  <span
                    className={cn(
                      "absolute inset-y-0 rounded-full transition-[width] duration-100 ease-linear motion-reduce:transition-none",
                      call.status === "failed"
                        ? "bg-red-500"
                        : call.status === "running"
                          ? "bg-foreground/50"
                          : call.status === "cancelled"
                            ? "bg-muted-foreground/40"
                            : "bg-foreground"
                    )}
                    style={{
                      left: at(start),
                      width: at(Math.max(end - start, 0)),
                    }}
                  />
                )}
              </span>
              <span className="text-right font-mono text-xs text-muted-foreground tabular-nums">
                {rank !== undefined ? (
                  <span title={`Finished ${ordinal(rank)}`}>
                    #{rank}
                    <span className="sr-only"> to finish</span>
                  </span>
                ) : call.status === "running" ? (
                  formatMs(now - start)
                ) : (
                  ""
                )}
                {call.end !== undefined && (
                  <span className="block text-[0.625rem]">
                    {formatMs(call.end - start)}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ol>

      {merge && (
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-md border px-2.5 py-2 transition-colors duration-300 motion-reduce:transition-none",
            settled
              ? "border-foreground/40"
              : "border-dashed text-muted-foreground"
          )}
        >
          <MergeIcon aria-hidden className="size-3.5 shrink-0" />
          <span className="grid min-w-0 leading-tight">
            <span className="truncate text-xs font-medium">{merge.label}</span>
            <span className="truncate text-xs text-muted-foreground">
              {settled
                ? (merge.detail ?? `${summary.done} of ${calls.length} results`)
                : `Waiting for ${summary.running + summary.queued} more`}
            </span>
          </span>
        </div>
      )}
    </section>
  )
}

/** Finishing places among the calls that succeeded, from 1. */
export function finishOrder(calls: ParallelCall[]) {
  return new Map(
    calls
      .filter((call) => call.status === "done" && call.end !== undefined)
      .sort((a, b) => a.end! - b.end!)
      .map((call, index) => [call.id, index + 1])
  )
}

export function summarizeCalls(calls: ParallelCall[]) {
  const count = (status: ParallelCallStatus) =>
    calls.filter((call) => call.status === status).length

  return {
    queued: count("queued"),
    running: count("running"),
    done: count("done"),
    failed: count("failed"),
    cancelled: count("cancelled"),
  }
}

function ordinal(rank: number) {
  const suffix =
    rank % 10 === 1 && rank % 100 !== 11
      ? "st"
      : rank % 10 === 2 && rank % 100 !== 12
        ? "nd"
        : rank % 10 === 3 && rank % 100 !== 13
          ? "rd"
          : "th"
  return `${rank}${suffix}`
}

export function formatMs(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`
}
