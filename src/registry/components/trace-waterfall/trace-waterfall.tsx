"use client"

import * as React from "react"
import { ChevronRightIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type TraceSpan = {
  id: string
  /** Spans whose parent is missing are drawn at the top level. */
  parentId?: string
  name: string
  /** `agent`, `model`, `tool` and `retrieval` have their own colors. */
  kind?: string
  /** Milliseconds after the trace started. */
  start: number
  /** Leave it out while the span is still running. */
  duration?: number
  status?: "ok" | "error"
  /** Anything else worth a glance, such as tokens or a model name. */
  detail?: string
}

export type TraceWaterfallOptions = {
  spans: TraceSpan[]
  /** Where running spans end, in milliseconds after the start. */
  now?: number
  /** Names the trace for assistive technology. */
  label?: string
  /** The span selected at first. */
  defaultSelectedId?: string
  onSelect?: (span: TraceSpan) => void
}

export type TraceWaterfallProps = TraceWaterfallOptions &
  Omit<React.ComponentProps<"div">, "children" | "onSelect">

export type TraceRow = {
  span: TraceSpan
  depth: number
  hasChildren: boolean
  /** Ids of every span above this one. */
  ancestors: string[]
}

const KIND_COLORS: Record<string, string> = {
  agent: "bg-chart-4",
  model: "bg-chart-1",
  tool: "bg-chart-2",
  retrieval: "bg-chart-3",
}

export function TraceWaterfall({
  spans,
  now,
  label = "Trace",
  defaultSelectedId,
  onSelect,
  className,
  ...props
}: TraceWaterfallProps) {
  const [collapsed, setCollapsed] = React.useState<ReadonlySet<string>>(
    () => new Set()
  )
  const [selectedId, setSelectedId] = React.useState(defaultSelectedId)

  const rows = React.useMemo(() => flattenSpans(spans), [spans])
  const visible = visibleRows(rows, collapsed)
  const total = Math.max(
    1,
    now ?? 0,
    ...spans.map((span) => span.start + (span.duration ?? 0))
  )
  const ticks = timeTicks(total)
  const selected = spans.find((span) => span.id === selectedId)
  const at = (ms: number) => `${(ms / total) * 100}%`

  const toggle = (id: string) =>
    setCollapsed((current) => {
      const next = new Set(current)
      if (!next.delete(id)) next.add(id)
      return next
    })

  return (
    <div
      data-slot="trace-waterfall"
      role="group"
      aria-label={label}
      className={cn(
        "overflow-hidden rounded-lg border bg-background text-sm",
        className
      )}
      {...props}
    >
      <div className="grid grid-cols-2 border-b font-mono text-xs text-muted-foreground sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="px-3 py-2">{pluralize(spans.length, "span")}</div>
        <div aria-hidden className="relative mr-14 border-l">
          {ticks.map((tick, index) => (
            <span
              key={tick}
              className={cn(
                "absolute top-2",
                index === 0 ? "pl-1" : "-translate-x-1/2",
                index % 2 === 1 && "max-sm:hidden"
              )}
              style={{ left: at(tick) }}
            >
              {formatDuration(tick)}
            </span>
          ))}
        </div>
      </div>

      <ul className="m-0 list-none p-0 py-1">
        {visible.map(({ span, depth, hasChildren }) => {
          const duration = span.duration ?? Math.max(0, total - span.start)
          const isRunning = span.duration === undefined
          const isOpen = !collapsed.has(span.id)
          const end = span.start + duration

          return (
            <li
              key={span.id}
              data-selected={span.id === selectedId || undefined}
              className="relative grid h-8 grid-cols-2 items-center hover:bg-accent/50 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] data-selected:bg-accent"
            >
              <div
                className="flex min-w-0 items-center gap-1 pr-2"
                style={{ paddingLeft: `${0.5 + depth * 0.875}rem` }}
              >
                {hasChildren ? (
                  <button
                    type="button"
                    className="relative z-10 flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
                    aria-expanded={isOpen}
                    aria-label={`${isOpen ? "Collapse" : "Expand"} ${span.name}`}
                    onClick={() => toggle(span.id)}
                  >
                    <ChevronRightIcon
                      aria-hidden
                      className={cn(
                        "size-3.5 transition-transform motion-reduce:transition-none",
                        isOpen && "rotate-90"
                      )}
                    />
                  </button>
                ) : (
                  <span aria-hidden className="size-5 shrink-0" />
                )}
                <button
                  type="button"
                  className="min-w-0 truncate rounded-sm text-left outline-none after:absolute after:inset-0 focus-visible:ring-2 focus-visible:ring-ring/50"
                  aria-pressed={span.id === selectedId}
                  aria-label={spanLabel(span, duration)}
                  onClick={() => {
                    setSelectedId(span.id)
                    onSelect?.(span)
                  }}
                >
                  <span
                    className={cn(
                      span.status === "error" && "text-destructive"
                    )}
                  >
                    {span.name}
                  </span>
                  {span.kind && (
                    <span className="ml-2 font-mono text-xs text-muted-foreground max-sm:hidden">
                      {span.kind}
                    </span>
                  )}
                </button>
              </div>

              <div aria-hidden className="relative mr-14 h-full border-l">
                {ticks.slice(1).map((tick) => (
                  <span
                    key={tick}
                    className="absolute inset-y-0 w-px bg-border/60"
                    style={{ left: at(tick) }}
                  />
                ))}
                <span
                  className={cn(
                    "absolute top-1/2 h-3 min-w-0.5 -translate-y-1/2 rounded-[2px]",
                    span.status === "error"
                      ? "bg-destructive"
                      : (KIND_COLORS[span.kind ?? ""] ?? "bg-chart-5"),
                    isRunning && "motion-safe:animate-pulse"
                  )}
                  style={{ left: at(span.start), width: at(duration) }}
                />
                <span
                  className="absolute top-1/2 -translate-y-1/2 pl-1 font-mono text-xs whitespace-nowrap text-muted-foreground"
                  style={{ left: at(end) }}
                >
                  {isRunning ? "running" : formatDuration(duration)}
                </span>
              </div>
            </li>
          )
        })}
      </ul>

      <div className="min-h-16 border-t px-3 py-2" aria-live="polite">
        {selected ? (
          <SpanDetails span={selected} total={total} />
        ) : (
          <p className="text-muted-foreground">
            Select a span to see its details.
          </p>
        )}
      </div>
    </div>
  )
}

function SpanDetails({ span, total }: { span: TraceSpan; total: number }) {
  const items = [
    ["Kind", span.kind],
    ["Starts", formatDuration(span.start)],
    [
      "Takes",
      span.duration === undefined
        ? "still running"
        : `${formatDuration(span.duration)} (${Math.round((span.duration / total) * 100)}%)`,
    ],
    ["Status", span.status === "error" ? "failed" : undefined],
    ["Detail", span.detail],
  ].filter((item): item is [string, string] => Boolean(item[1]))

  return (
    <div>
      <div className="font-medium">{span.name}</div>
      <dl className="m-0 mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs">
        {items.map(([term, value]) => (
          <div key={term} className="flex gap-1">
            <dt className="text-muted-foreground">{term}</dt>
            <dd
              className={cn(
                "m-0 font-mono",
                term === "Status" && "text-destructive"
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function spanLabel(span: TraceSpan, duration: number) {
  return [
    span.name,
    span.kind,
    `starts at ${formatDuration(span.start)}`,
    span.duration === undefined
      ? "still running"
      : `takes ${formatDuration(duration)}`,
    span.status === "error" && "failed",
  ]
    .filter(Boolean)
    .join(", ")
}

/** Depth-first, children in the order they started. */
export function flattenSpans(spans: TraceSpan[]): TraceRow[] {
  const ids = new Set(spans.map((span) => span.id))
  const children = new Map<string | undefined, TraceSpan[]>()

  for (const span of spans) {
    const parent =
      span.parentId && ids.has(span.parentId) ? span.parentId : undefined
    children.set(parent, [...(children.get(parent) ?? []), span])
  }

  const rows: TraceRow[] = []
  const seen = new Set<string>()

  const visit = (parent: string | undefined, ancestors: string[]) => {
    const list = (children.get(parent) ?? []).toSorted(
      (a, b) => a.start - b.start
    )

    for (const span of list) {
      // A cycle in the parent ids would otherwise never end.
      if (seen.has(span.id)) continue
      seen.add(span.id)

      rows.push({
        span,
        depth: ancestors.length,
        hasChildren: (children.get(span.id)?.length ?? 0) > 0,
        ancestors,
      })
      visit(span.id, [...ancestors, span.id])
    }
  }

  visit(undefined, [])
  return rows
}

export function visibleRows(rows: TraceRow[], collapsed: ReadonlySet<string>) {
  return rows.filter((row) => !row.ancestors.some((id) => collapsed.has(id)))
}

/** Round steps of 1, 2 or 5, with at most `count` of them across `total`. */
export function timeTicks(total: number, count = 5) {
  const rough = total / count
  const magnitude = 10 ** Math.floor(Math.log10(rough))
  const step =
    [1, 2, 5, 10].map((factor) => factor * magnitude).find((s) => s >= rough) ??
    rough

  const ticks: number[] = []
  for (let tick = 0; tick <= total + 1e-9; tick += step) {
    ticks.push(Math.round(tick * 1000) / 1000)
  }
  return ticks
}

/** `0`, `850ms`, `4.2s`, `1m 5s`. */
export function formatDuration(ms: number) {
  if (ms === 0) {
    return "0"
  }

  if (ms < 1000) {
    return `${Math.round(ms)}ms`
  }

  if (ms < 10_000) {
    return `${(Math.round(ms / 100) / 10).toString()}s`
  }

  const seconds = Math.round(ms / 1000)

  if (seconds < 60) {
    return `${seconds}s`
  }

  const rest = seconds % 60
  return rest ? `${Math.floor(seconds / 60)}m ${rest}s` : `${seconds / 60}m`
}

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}
