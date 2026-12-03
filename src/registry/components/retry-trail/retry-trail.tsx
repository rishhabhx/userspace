import * as React from "react"
import { CheckIcon, HourglassIcon, LoaderIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type Attempt = {
  id: string
  /** What was tried, such as a model or an endpoint. */
  target: string
  /** A switch to a different target than the one before. */
  fallback?: boolean
  status: "waiting" | "running" | "failed" | "succeeded"
  /** Such as "Timed out after 30s" or "429 rate limited". */
  error?: string
  /** Milliseconds the attempt took, or has taken so far. */
  ms?: number
  /** Milliseconds of backoff before this attempt. */
  backoff?: number
  /** Milliseconds of backoff still to go, while waiting. */
  backoffLeft?: number
}

export type RetryTrailOptions = {
  attempts: Attempt[]
  label?: string
  className?: string
}

/** Every attempt at one step: failures, the waits between retries, fallbacks, and how it ended. */
export function RetryTrail({
  attempts,
  label = "Attempts",
  className,
}: RetryTrailOptions) {
  const summary = summarizeAttempts(attempts)

  return (
    <section
      data-slot="retry-trail"
      aria-label={label}
      className={cn("flex flex-col gap-3 text-sm", className)}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-medium">{label}</span>
        <span
          aria-live="polite"
          className={cn(
            "font-mono text-xs tabular-nums",
            summary.outcome === "succeeded"
              ? "text-emerald-600 dark:text-emerald-400"
              : summary.outcome === "failed"
                ? "text-red-600 dark:text-red-400"
                : "text-muted-foreground"
          )}
        >
          {summaryText(summary)}
        </span>
      </header>

      {/* Top to bottom, so long targets and any number of tries fit. */}
      <ol className="m-0 flex list-none flex-col p-0">
        {attempts.map((attempt, index) => (
          <li key={attempt.id} className="flex flex-col">
            {index > 0 && (
              <span
                aria-hidden
                className="flex h-7 items-center gap-1.5 border-x border-transparent px-3 text-muted-foreground"
              >
                {/* Same box as the card below, so the line meets its status icon. */}
                <span className="flex h-full w-3 shrink-0 justify-center">
                  <span className="h-full w-px bg-border" />
                </span>
                {attempt.backoff !== undefined && attempt.backoff > 0 && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-mono text-[0.625rem] tabular-nums",
                      attempt.status === "waiting" &&
                        "border-foreground/40 text-foreground"
                    )}
                  >
                    <HourglassIcon className="size-2.5" />
                    {attempt.status === "waiting" &&
                    attempt.backoffLeft !== undefined
                      ? `${formatMs(attempt.backoffLeft)} left`
                      : `waited ${formatMs(attempt.backoff)}`}
                  </span>
                )}
              </span>
            )}
            <div
              className={cn(
                "grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-lg border bg-card px-3 py-2 transition-colors duration-300 motion-reduce:transition-none",
                attempt.status === "succeeded" && "border-emerald-500/50",
                attempt.status === "failed" && "border-red-500/40",
                attempt.status === "running" && "border-foreground/40",
                attempt.status === "waiting" && "border-dashed opacity-60"
              )}
            >
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <StatusIcon status={attempt.status} />
                Try {index + 1}
                {attempt.backoff !== undefined && attempt.backoff > 0 && (
                  <span className="sr-only">
                    , after waiting {formatMs(attempt.backoff)}
                  </span>
                )}
              </span>
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate font-mono text-xs font-medium">
                  {attempt.target}
                </span>
                {attempt.fallback && (
                  <span className="shrink-0 rounded-sm border border-sky-500/40 px-1 font-mono text-[0.625rem] text-sky-700 dark:text-sky-300">
                    fallback
                  </span>
                )}
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {attempt.ms !== undefined &&
                  attempt.status !== "waiting" &&
                  formatMs(attempt.ms)}
              </span>
              <span
                className={cn(
                  "col-span-2 col-start-2 truncate text-xs",
                  attempt.status === "failed"
                    ? "text-red-600 dark:text-red-400"
                    : "text-muted-foreground"
                )}
              >
                {attempt.status === "failed"
                  ? (attempt.error ?? "Failed")
                  : attempt.status === "succeeded"
                    ? "Succeeded"
                    : attempt.status === "running"
                      ? "Running"
                      : "Waiting to retry"}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

function StatusIcon({ status }: { status: Attempt["status"] }) {
  const className = "size-3 shrink-0"

  switch (status) {
    case "succeeded":
      return (
        <CheckIcon aria-hidden className={cn(className, "text-emerald-500")} />
      )
    case "failed":
      return <XIcon aria-hidden className={cn(className, "text-red-500")} />
    case "running":
      return (
        <LoaderIcon
          aria-hidden
          className={cn(className, "motion-safe:animate-spin")}
        />
      )
    case "waiting":
      return <HourglassIcon aria-hidden className={className} />
  }
}

export type AttemptSummary = {
  outcome: "succeeded" | "failed" | "pending"
  retries: number
  fallbacks: number
  /** Milliseconds across attempts and waits. */
  total: number
  /** From 1; the try that succeeded. */
  succeededOn?: number
}

export function summarizeAttempts(attempts: Attempt[]): AttemptSummary {
  const winner = attempts.findIndex((attempt) => attempt.status === "succeeded")
  const last = attempts.at(-1)

  return {
    outcome:
      winner !== -1
        ? "succeeded"
        : last?.status === "failed"
          ? "failed"
          : "pending",
    retries: Math.max(0, attempts.length - 1),
    fallbacks: attempts.filter((attempt) => attempt.fallback).length,
    total: attempts.reduce(
      (sum, attempt) => sum + (attempt.ms ?? 0) + (attempt.backoff ?? 0),
      0
    ),
    succeededOn: winner === -1 ? undefined : winner + 1,
  }
}

function summaryText(summary: AttemptSummary) {
  const extras = [
    summary.retries > 0 &&
      `${summary.retries} ${summary.retries === 1 ? "retry" : "retries"}`,
    summary.fallbacks > 0 &&
      `${summary.fallbacks} fallback${summary.fallbacks === 1 ? "" : "s"}`,
  ].filter(Boolean)

  const tail = `${extras.length > 0 ? `, ${extras.join(", ")}` : ""} · ${formatMs(summary.total)}`

  switch (summary.outcome) {
    case "succeeded":
      return `Succeeded on try ${summary.succeededOn}${tail}`
    case "failed":
      return `Gave up${tail}`
    case "pending":
      return `Trying${tail}`
  }
}

export function formatMs(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${Math.round(ms)}ms`
}
