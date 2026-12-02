import * as React from "react"

import { cn } from "@/lib/utils"

export type TurnStage = {
  /** Such as "Endpointing", "Transcription", "Model" or "Speech". */
  name: string
  ms: number
}

export type Turn = {
  id: string
  /** What the caller said, or a short label for the turn. */
  label?: string
  stages: TurnStage[]
}

export type TurnLatencyOptions = {
  turns: Turn[]
  /** Replies slower than this are flagged. */
  target?: number
  label?: string
  className?: string
}

const COLORS = [
  "bg-foreground",
  "bg-foreground/70",
  "bg-foreground/45",
  "bg-foreground/25",
  "bg-foreground/12",
]

/**
 * How long a voice agent took to answer each turn, split into the steps it
 * takes: noticing the caller stopped, transcribing, thinking and speaking.
 */
export function TurnLatency({
  turns,
  target = 800,
  label = "Reply time per turn",
  className,
}: TurnLatencyOptions) {
  const stageNames = stageOrder(turns)
  const totals = turns.map(turnTotal)
  const scale = Math.max(target * 1.25, ...totals, 1)
  const summary = summarizeTurns(turns, target)
  const at = (ms: number) => `${(ms / scale) * 100}%`

  return (
    <figure
      data-slot="turn-latency"
      className={cn("m-0 flex flex-col gap-3 text-sm", className)}
    >
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-medium">{label}</span>
        {turns.length > 0 && (
          <span className="flex gap-3 font-mono text-xs text-muted-foreground tabular-nums">
            <span>median {formatMs(summary.median)}</span>
            <span>p95 {formatMs(summary.p95)}</span>
            <span
              className={cn(
                summary.over > 0 && "text-red-600 dark:text-red-400"
              )}
            >
              {summary.over} of {turns.length} over {formatMs(target)}
            </span>
          </span>
        )}
      </figcaption>

      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {turns.map((turn, index) => {
          const total = totals[index]
          const slow = total > target

          return (
            <li
              key={turn.id}
              className="grid grid-cols-[minmax(0,9rem)_1fr_3.5rem] items-center gap-3 max-sm:grid-cols-[minmax(0,5rem)_1fr_3.5rem]"
            >
              <span
                className="truncate text-xs text-muted-foreground"
                title={turn.label}
              >
                {turn.label ?? `Turn ${index + 1}`}
              </span>

              <div className="relative h-5 rounded-sm bg-muted/50">
                <div className="absolute inset-0 flex overflow-hidden rounded-sm">
                  {turn.stages.map((stage) => (
                    <span
                      key={stage.name}
                      title={`${stage.name}: ${formatMs(stage.ms)}`}
                      className={cn(
                        "h-full shrink-0 transition-[width] duration-300 ease-out motion-reduce:transition-none",
                        COLORS[stageNames.indexOf(stage.name) % COLORS.length]
                      )}
                      style={{ width: at(stage.ms) }}
                    />
                  ))}
                </div>
                <span
                  aria-hidden
                  className="absolute -inset-y-1 w-px bg-red-500"
                  style={{ left: at(target) }}
                />
              </div>

              <span
                className={cn(
                  "text-right font-mono text-xs tabular-nums",
                  slow
                    ? "font-medium text-red-600 dark:text-red-400"
                    : "text-muted-foreground"
                )}
              >
                {formatMs(total)}
                {slow && <span className="sr-only">, over target</span>}
              </span>

              <span className="sr-only">
                {turn.stages
                  .map((stage) => `${stage.name} ${formatMs(stage.ms)}`)
                  .join(", ")}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {stageNames.map((name, index) => (
          <span key={name} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className={cn(
                "size-2 rounded-xs",
                COLORS[index % COLORS.length],
                index === COLORS.length - 1 && "ring-1 ring-border"
              )}
            />
            {name}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-px bg-red-500" />
          Target {formatMs(target)}
        </span>
      </div>
    </figure>
  )
}

export function turnTotal(turn: Turn) {
  return turn.stages.reduce((sum, stage) => sum + stage.ms, 0)
}

/** Stage names in the order they first appear, so colors stay put. */
export function stageOrder(turns: Turn[]) {
  const names: string[] = []

  for (const turn of turns) {
    for (const stage of turn.stages) {
      if (!names.includes(stage.name)) names.push(stage.name)
    }
  }

  return names
}

/** The value below which `share` of the values fall, by nearest rank. */
export function percentile(values: number[], share: number) {
  if (values.length === 0) {
    return 0
  }

  const sorted = [...values].sort((a, b) => a - b)
  const rank = Math.ceil(share * sorted.length)
  return sorted[Math.min(sorted.length, Math.max(rank, 1)) - 1]
}

export function summarizeTurns(turns: Turn[], target: number) {
  const totals = turns.map(turnTotal)

  return {
    median: percentile(totals, 0.5),
    p95: percentile(totals, 0.95),
    over: totals.filter((total) => total > target).length,
  }
}

export function formatMs(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${Math.round(ms)}ms`
}
