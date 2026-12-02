import * as React from "react"

import { cn } from "@/lib/utils"

export type FlowStep = {
  id: string
  label: string
  detail?: string
  /** Ids of the steps this one can lead to. */
  next?: string[]
}

export type CallFlowOptions = {
  /** The first step is where every call starts. */
  steps: FlowStep[]
  /** Ids of the steps taken so far, in order; the last is the current one. */
  path: string[]
  /** The last step in the path finished the call. */
  done?: boolean
  /** The last step in the path failed. */
  failed?: boolean
  label?: string
  className?: string
}

export type FlowEdge = { from: string; to: string; back: boolean }

export type FlowLayout = {
  /** Step ids per row, top to bottom. */
  rows: string[][]
  place: Map<string, { row: number; column: number; columns: number }>
  edges: FlowEdge[]
}

/** Row height and the node inside it, in pixels. */
const PITCH = 76
const NODE = 44

/** The steps of an agent's script, with the path this call took drawn in. */
export function CallFlow({
  steps,
  path,
  done = false,
  failed = false,
  label = "Call flow",
  className,
}: CallFlowOptions) {
  const layout = layoutFlow(steps)
  const byId = new Map(steps.map((step) => [step.id, step]))
  const current = path.at(-1)
  const taken = new Set(
    path.slice(1).map((id, index) => `${path[index]}>${id}`)
  )
  const height = layout.rows.length * PITCH - (PITCH - NODE)
  const x = (id: string) => {
    const place = layout.place.get(id)!
    return ((place.column + 0.5) / place.columns) * 100
  }

  return (
    <figure
      data-slot="call-flow"
      className={cn("m-0 flex flex-col gap-3 text-sm", className)}
    >
      <figcaption className="flex items-baseline justify-between gap-4">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {path.length} of {steps.length} steps
        </span>
      </figcaption>

      <div aria-hidden className="relative" style={{ height }}>
        <svg
          className="absolute inset-0 size-full overflow-visible"
          viewBox={`0 0 100 ${height}`}
          preserveAspectRatio="none"
        >
          {layout.edges
            .filter((edge) => !edge.back)
            .map((edge) => {
              const from = layout.place.get(edge.from)!
              const to = layout.place.get(edge.to)!
              const y1 = from.row * PITCH + NODE
              const y2 = to.row * PITCH
              const middle = (y1 + y2) / 2
              const isTaken = taken.has(`${edge.from}>${edge.to}`)

              return (
                <path
                  key={`${edge.from}>${edge.to}`}
                  d={`M ${x(edge.from)} ${y1} C ${x(edge.from)} ${middle}, ${x(edge.to)} ${middle}, ${x(edge.to)} ${y2}`}
                  fill="none"
                  vectorEffect="non-scaling-stroke"
                  className={cn(
                    "transition-[stroke,stroke-width] duration-300 motion-reduce:transition-none",
                    isTaken
                      ? "stroke-foreground stroke-2"
                      : "stroke-border [stroke-dasharray:4_4]"
                  )}
                />
              )
            })}
        </svg>

        {layout.rows.map((row, rowIndex) => (
          <div
            key={row.join()}
            className="absolute inset-x-0 grid"
            style={{
              top: rowIndex * PITCH,
              height: NODE,
              gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))`,
            }}
          >
            {row.map((id) => {
              const step = byId.get(id)!
              const visited = path.includes(id)
              const isCurrent = id === current
              const loops = layout.edges.filter(
                (edge) => edge.back && edge.from === id
              )

              return (
                <div key={id} className="flex min-w-0 justify-center px-1.5">
                  <div
                    title={step.detail}
                    className={cn(
                      "relative flex w-full max-w-48 min-w-0 flex-col justify-center rounded-lg border bg-card px-2.5 transition-[border-color,color,box-shadow] duration-300 motion-reduce:transition-none",
                      isCurrent && failed
                        ? "border-red-500 text-foreground"
                        : isCurrent && !done
                          ? "border-foreground text-foreground ring-3 ring-foreground/10"
                          : visited
                            ? "border-foreground/40 text-foreground"
                            : "border-dashed text-muted-foreground"
                    )}
                  >
                    <span className="truncate text-xs font-medium">
                      {step.label}
                    </span>
                    {(step.detail || loops.length > 0) && (
                      <span className="truncate text-[0.625rem] text-muted-foreground">
                        {loops.length > 0
                          ? `↺ ${loops.map((edge) => byId.get(edge.to)?.label).join(", ")}`
                          : step.detail}
                      </span>
                    )}
                    {isCurrent && !done && !failed && (
                      <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-foreground motion-safe:animate-pulse" />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>

      <ol aria-label="Path taken" className="sr-only">
        {path.map((id, index) => (
          <li
            key={`${id}-${index}`}
            aria-current={index === path.length - 1 ? "step" : undefined}
          >
            {byId.get(id)?.label}
            {index === path.length - 1 &&
              (failed ? ", failed" : done ? ", finished" : ", in progress")}
          </li>
        ))}
      </ol>
    </figure>
  )
}

/**
 * Rows by distance from the first step. A link to a step on the same row or
 * above is a loop, drawn as a note rather than a line.
 */
export function layoutFlow(steps: FlowStep[]): FlowLayout {
  const byId = new Map(steps.map((step) => [step.id, step]))
  const depth = new Map<string, number>()
  const queue: string[] = []

  if (steps[0]) {
    depth.set(steps[0].id, 0)
    queue.push(steps[0].id)
  }

  while (queue.length > 0) {
    const id = queue.shift()!
    for (const next of byId.get(id)?.next ?? []) {
      if (byId.has(next) && !depth.has(next)) {
        depth.set(next, depth.get(id)! + 1)
        queue.push(next)
      }
    }
  }

  // Steps nothing leads to go at the bottom rather than vanish.
  const deepest = Math.max(0, ...depth.values())
  for (const step of steps) {
    if (!depth.has(step.id)) depth.set(step.id, deepest + 1)
  }

  const rows: string[][] = []
  for (const step of steps) {
    const row = depth.get(step.id)!
    ;(rows[row] ??= []).push(step.id)
  }

  const compact = rows.filter(Boolean)
  const place = new Map<
    string,
    { row: number; column: number; columns: number }
  >()
  compact.forEach((row, rowIndex) =>
    row.forEach((id, column) =>
      place.set(id, { row: rowIndex, column, columns: row.length })
    )
  )

  const edges: FlowEdge[] = steps.flatMap((step) =>
    (step.next ?? [])
      .filter((next) => place.has(next))
      .map((next) => ({
        from: step.id,
        to: next,
        back: place.get(next)!.row <= place.get(step.id)!.row,
      }))
  )

  return { rows: compact, place, edges }
}
