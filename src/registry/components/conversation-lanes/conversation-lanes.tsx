import * as React from "react"

import { cn } from "@/lib/utils"

export type Speaker = "caller" | "agent"

export type SpeechSegment = {
  speaker: Speaker
  /** Milliseconds from the start of the call. */
  start: number
  /** Leave out while the segment is still being spoken. */
  end?: number
  /** What was said, shown on hover and read by assistive technology. */
  text?: string
}

export type ConversationLanesOptions = {
  segments: SpeechSegment[]
  /** Where the call is now; open segments run to here. */
  now?: number
  /** Length of the time axis. Defaults to the end of the last segment or `now`. */
  duration?: number
  /** Silences at least this long are marked. */
  gapThreshold?: number
  names?: Record<Speaker, string>
  label?: string
  className?: string
}

export type Overlap = {
  start: number
  end: number
  /** Who started speaking over the other. */
  by: Speaker
}

export type Gap = { start: number; end: number }

const LANES: Speaker[] = ["agent", "caller"]

/** Who spoke when on a call, with talk-overs and long silences marked. */
export function ConversationLanes({
  segments,
  now,
  duration,
  gapThreshold = 1500,
  names = { caller: "Caller", agent: "Agent" },
  label = "Conversation",
  className,
}: ConversationLanesOptions) {
  const closed = closeSegments(segments, now)
  const total = Math.max(
    duration ?? 0,
    now ?? 0,
    ...closed.map((segment) => segment.end),
    1
  )
  const overlaps = findOverlaps(closed)
  const gaps = findGaps(closed, gapThreshold, now)
  const ticks = timeTicks(total)
  const at = (ms: number) => `${(ms / total) * 100}%`
  const span = (start: number, end: number) => ({
    left: at(start),
    width: `${(Math.max(end - start, 0) / total) * 100}%`,
  })

  const playhead = now !== undefined && (
    <span
      className="absolute inset-y-0 w-px bg-foreground/40"
      style={{ left: at(now) }}
    />
  )

  return (
    <figure
      data-slot="conversation-lanes"
      className={cn("m-0 flex flex-col gap-3 text-sm", className)}
    >
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="font-medium">{label}</span>
        <span className="flex gap-3 font-mono text-xs text-muted-foreground">
          <span>
            {overlaps.length} talk-over{overlaps.length === 1 ? "" : "s"}
          </span>
          <span>
            {gaps.length} long silence{gaps.length === 1 ? "" : "s"}
          </span>
        </span>
      </figcaption>

      <div
        aria-hidden
        className="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-1"
      >
        {LANES.map((speaker) => (
          <React.Fragment key={speaker}>
            <span className="truncate font-mono text-xs text-muted-foreground">
              {names[speaker]}
            </span>
            <div className="relative h-7 rounded-md bg-muted/50">
              {closed
                .filter((segment) => segment.speaker === speaker)
                .map((segment, index) => (
                  <span
                    key={`${segment.start}-${index}`}
                    title={segment.text}
                    className={cn(
                      "absolute inset-y-1.5 min-w-0.5 rounded-sm",
                      speaker === "agent"
                        ? "bg-foreground"
                        : "bg-muted-foreground/60",
                      segment.open && "motion-safe:animate-pulse"
                    )}
                    style={span(segment.start, segment.end)}
                  />
                ))}
              {playhead}
            </div>
          </React.Fragment>
        ))}

        <span className="font-mono text-xs text-muted-foreground">Events</span>
        <div className="relative h-5">
          {overlaps.map((overlap) => (
            <span
              key={`o-${overlap.start}`}
              title={`${names[overlap.by]} talked over for ${formatSeconds(overlap.end - overlap.start)}`}
              className="absolute inset-y-1 min-w-1 rounded-sm bg-red-500/80"
              style={span(overlap.start, overlap.end)}
            />
          ))}
          {gaps.map((gap) => (
            <span
              key={`g-${gap.start}`}
              title={`Silence for ${formatSeconds(gap.end - gap.start)}`}
              className="absolute inset-y-2 border-y border-dashed border-amber-500"
              style={span(gap.start, gap.end)}
            />
          ))}
          {playhead}
        </div>

        <span />
        <div className="relative h-4 font-mono text-[0.625rem] text-muted-foreground tabular-nums">
          {ticks.map((tick, index) => (
            <span
              key={tick}
              className={cn(
                "absolute -translate-x-1/2",
                index === 0 && "translate-x-0",
                index % 2 === 1 && "max-sm:hidden"
              )}
              style={{ left: at(tick) }}
            >
              {formatSeconds(tick)}
            </span>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <Legend className="bg-foreground">{names.agent}</Legend>
        <Legend className="bg-muted-foreground/60">{names.caller}</Legend>
        <Legend className="bg-red-500/80">Talk-over</Legend>
        <Legend className="h-1.5 border-y border-dashed border-amber-500 bg-transparent">
          Silence over {formatSeconds(gapThreshold)}
        </Legend>
      </div>

      <ol className="sr-only">
        {closed.map((segment, index) => (
          <li key={`${segment.start}-${index}`}>
            {names[segment.speaker]}, {formatSeconds(segment.start)} to{" "}
            {formatSeconds(segment.end)}
            {segment.open ? ", still speaking" : ""}
            {segment.text ? `: ${segment.text}` : ""}
          </li>
        ))}
        {overlaps.map((overlap) => (
          <li key={`o-${overlap.start}`}>
            {names[overlap.by]} talked over at {formatSeconds(overlap.start)}{" "}
            for {formatSeconds(overlap.end - overlap.start)}
          </li>
        ))}
      </ol>
    </figure>
  )
}

function Legend({
  className,
  children,
}: {
  className: string
  children: React.ReactNode
}) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden className={cn("h-2 w-3 rounded-xs", className)} />
      {children}
    </span>
  )
}

type ClosedSegment = SpeechSegment & { end: number; open: boolean }

/** Gives open segments an end at `now`, and drops ones that start later. */
export function closeSegments(
  segments: SpeechSegment[],
  now?: number
): ClosedSegment[] {
  return segments
    .filter((segment) => now === undefined || segment.start <= now)
    .map((segment) => ({
      ...segment,
      end: segment.end ?? now ?? segment.start,
      open: segment.end === undefined,
    }))
    .sort((a, b) => a.start - b.start)
}

/** Stretches where both spoke at once, credited to whoever started second. */
export function findOverlaps(
  segments: Pick<ClosedSegment, "speaker" | "start" | "end">[]
): Overlap[] {
  const overlaps: Overlap[] = []
  const agent = segments.filter((segment) => segment.speaker === "agent")
  const caller = segments.filter((segment) => segment.speaker === "caller")

  for (const a of agent) {
    for (const c of caller) {
      const start = Math.max(a.start, c.start)
      const end = Math.min(a.end, c.end)

      if (end > start) {
        overlaps.push({
          start,
          end,
          by: a.start > c.start ? "agent" : "caller",
        })
      }
    }
  }

  return overlaps.sort((a, b) => a.start - b.start)
}

/** Stretches where nobody spoke for at least `threshold`. */
export function findGaps(
  segments: Pick<ClosedSegment, "start" | "end">[],
  threshold: number,
  now?: number
): Gap[] {
  const gaps: Gap[] = []
  const sorted = [...segments].sort((a, b) => a.start - b.start)
  let reached = sorted[0]?.start ?? 0

  for (const segment of sorted) {
    if (segment.start - reached >= threshold) {
      gaps.push({ start: reached, end: segment.start })
    }
    reached = Math.max(reached, segment.end)
  }

  // The silence still going on at the end counts too.
  if (now !== undefined && now - reached >= threshold && sorted.length > 0) {
    gaps.push({ start: reached, end: now })
  }

  return gaps
}

/** Evenly spaced whole seconds that fit about six labels. */
export function timeTicks(total: number) {
  const steps = [1000, 2000, 5000, 10000, 15000, 30000, 60000, 120000, 300000]
  const step =
    steps.find((candidate) => total / candidate <= 6) ?? steps.at(-1)!
  const ticks: number[] = []

  for (let tick = 0; tick <= total; tick += step) {
    ticks.push(tick)
  }

  return ticks
}

export function formatSeconds(ms: number) {
  // Round first, so 59.96s reads as 1m 0s rather than 60.0s.
  const tenths = Math.round(ms / 100) / 10

  if (tenths < 60) {
    return `${Number.isInteger(tenths) ? tenths : tenths.toFixed(1)}s`
  }

  const total = Math.round(ms / 1000)
  return `${Math.floor(total / 60)}m ${total % 60}s`
}
