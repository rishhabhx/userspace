import * as React from "react"

import { cn } from "@/lib/utils"

export type ContextPart = {
  label: string
  tokens: number
  /** Background class for its share of the bar, e.g. `bg-chart-1`. */
  className?: string
}

export type ContextMark = {
  /** Tokens at which something happens. */
  at: number
  label: string
}

export type ContextMeterOptions = {
  /** What fills the window, in the order it is drawn. */
  parts: ContextPart[]
  /** Size of the context window, in tokens. */
  limit: number
  /** Thresholds, such as where tool results are cleared or the context is compacted. */
  marks?: ContextMark[]
  /** Names the meter for assistive technology. */
  label?: string
  /** Hides the list of parts below the bar. */
  hideLegend?: boolean
}

export type ContextMeterProps = ContextMeterOptions &
  Omit<React.ComponentProps<"figure">, "children">

const COLORS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
]

export function ContextMeter({
  parts,
  limit,
  marks = [],
  label = "Context",
  hideLegend = false,
  className,
  ...props
}: ContextMeterProps) {
  const layout = layoutContext(parts, limit)
  const isOver = layout.used > limit
  const position = (tokens: number) => (tokens / layout.scale) * 100

  return (
    <figure
      data-slot="context-meter"
      className={cn("m-0 text-sm", className)}
      {...props}
    >
      <figcaption className="mb-2 flex items-baseline justify-between gap-4">
        <span className="font-medium">{label}</span>
        <span
          className={cn(
            "font-mono text-xs text-muted-foreground tabular-nums",
            isOver && "text-destructive"
          )}
        >
          {formatTokens(layout.used)} / {formatTokens(limit)} ·{" "}
          {Math.round((layout.used / limit) * 100)}%
        </span>
      </figcaption>

      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(layout.used, limit)}
        aria-valuetext={`${formatTokens(layout.used)} of ${formatTokens(limit)} tokens${isOver ? ", over the limit" : ""}`}
        className="relative"
      >
        <div className="flex h-3 overflow-hidden rounded-sm bg-muted">
          {parts.map((part, index) => (
            <div
              key={index}
              className={cn(
                "h-full border-r border-background transition-[width] duration-300 last:border-r-0 motion-reduce:transition-none",
                part.className ?? COLORS[index % COLORS.length]
              )}
              style={{ width: `${layout.segments[index].width}%` }}
              title={`${part.label}: ${formatTokens(part.tokens)}`}
            />
          ))}
        </div>

        {marks.map((mark) => (
          <span
            key={mark.at}
            aria-hidden
            className="absolute -inset-y-1 w-px bg-foreground/70"
            style={{ left: `${position(mark.at)}%` }}
          />
        ))}

        {isOver && (
          <span
            aria-hidden
            className="absolute -inset-y-1.5 w-0.5 bg-destructive"
            style={{ left: `${position(limit)}%` }}
          />
        )}
      </div>

      {marks.length > 0 && (
        // One row per mark, so labels of nearby marks never overlap.
        <ul
          className="m-0 mt-1.5 list-none p-0 font-mono text-xs text-muted-foreground"
          aria-label="Thresholds"
        >
          {marks
            .toSorted((a, b) => a.at - b.at)
            .map((mark) => {
              const left = position(mark.at)

              return (
                <li key={mark.at} className="relative h-4">
                  <span
                    className={cn(
                      "absolute top-0 whitespace-nowrap",
                      left > 66
                        ? "-translate-x-full"
                        : left > 33 && "-translate-x-1/2"
                    )}
                    style={{ left: `${left}%` }}
                  >
                    {mark.label} · {formatTokens(mark.at)}
                  </span>
                </li>
              )
            })}
        </ul>
      )}

      {!hideLegend && (
        <ul className="m-0 mt-3 grid list-none grid-cols-1 gap-x-6 gap-y-1 p-0 sm:grid-cols-2">
          {parts.map((part, index) => (
            <LegendItem
              key={index}
              color={part.className ?? COLORS[index % COLORS.length]}
              label={part.label}
              tokens={part.tokens}
              share={part.tokens / limit}
            />
          ))}
          {layout.free > 0 && (
            <LegendItem
              color="bg-muted"
              label="Free"
              tokens={layout.free}
              share={layout.free / limit}
            />
          )}
        </ul>
      )}
    </figure>
  )
}

function LegendItem({
  color,
  label,
  tokens,
  share,
}: {
  color: string
  label: string
  tokens: number
  share: number
}) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden
        className={cn("size-2 shrink-0 rounded-[2px]", color)}
      />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {formatTokens(tokens)} · {formatShare(share)}
      </span>
    </li>
  )
}

/**
 * Widths are shares of the window, or of what is in it once that is more than
 * the window holds, so an overflow still fits the bar.
 */
export function layoutContext(parts: ContextPart[], limit: number) {
  const used = parts.reduce((sum, part) => sum + Math.max(0, part.tokens), 0)
  const scale = Math.max(limit, used, 1)

  let offset = 0
  const segments = parts.map((part) => {
    const width = (Math.max(0, part.tokens) / scale) * 100
    const segment = { offset, width }
    offset += width
    return segment
  })

  return { used, scale, free: Math.max(0, limit - used), segments }
}

/** `850`, `9.2k`, `150k`, `1.25M`. */
export function formatTokens(tokens: number) {
  if (tokens < 1000) {
    return String(Math.round(tokens))
  }

  if (tokens < 1_000_000) {
    return `${trim((tokens / 1000).toFixed(tokens < 100_000 ? 1 : 0))}k`
  }

  return `${trim((tokens / 1_000_000).toFixed(2))}M`
}

function formatShare(share: number) {
  const percent = share * 100
  return percent > 0 && percent < 1 ? "<1%" : `${Math.round(percent)}%`
}

function trim(value: string) {
  return value.includes(".") ? value.replace(/\.?0+$/, "") : value
}
