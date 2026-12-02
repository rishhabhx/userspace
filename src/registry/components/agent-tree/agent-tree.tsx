import * as React from "react"
import {
  BanIcon,
  CircleCheckIcon,
  CircleDashedIcon,
  CircleXIcon,
  LoaderCircleIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type AgentStatus = "queued" | "running" | "done" | "failed" | "cancelled"

export type AgentNode = {
  id: string
  name: string
  status: AgentStatus
  /** What it was asked to do. */
  task?: string
  /** What it is doing right now, shown while it runs. */
  activity?: string
  /** Milliseconds it has been running, or ran. */
  elapsed?: number
  tokens?: number
  /** Anything else for the end of the row, such as a cost. */
  meta?: string
  /** Subagents it started. */
  children?: AgentNode[]
}

export type AgentTreeOptions = {
  root: AgentNode
  /** Names the tree for assistive technology. */
  label?: string
}

export type AgentTreeProps = AgentTreeOptions &
  Omit<React.ComponentProps<"div">, "children">

const STATUSES: AgentStatus[] = [
  "running",
  "queued",
  "done",
  "failed",
  "cancelled",
]

export function AgentTree({
  root,
  label = "Agents",
  className,
  ...props
}: AgentTreeProps) {
  const counts = countStatuses(root)

  return (
    <div
      data-slot="agent-tree"
      role="group"
      aria-label={label}
      className={cn(
        "rounded-lg border bg-background p-3 text-sm text-foreground",
        className
      )}
      {...props}
    >
      <p className="mb-3 font-mono text-xs text-muted-foreground">
        {[
          pluralize(counts.total, "agent"),
          ...STATUSES.filter((status) => counts[status] > 0).map(
            (status) => `${counts[status]} ${status}`
          ),
        ].join(" · ")}
      </p>

      <ul className="m-0 list-none p-0">
        <AgentItem node={root} isRoot />
      </ul>
    </div>
  )
}

function AgentItem({ node, isRoot }: { node: AgentNode; isRoot?: boolean }) {
  const meta = [
    node.elapsed !== undefined && formatDuration(node.elapsed),
    node.tokens !== undefined && `${formatTokens(node.tokens)} tokens`,
    node.meta,
  ].filter(Boolean)

  return (
    <li
      data-status={node.status}
      className={cn(
        !isRoot &&
          // Guide lines: an elbow into this row, and a line down to the next sibling.
          "relative pl-6 before:absolute before:top-0 before:left-2 before:h-3 before:w-3.5 before:rounded-bl-sm before:border-b before:border-l after:absolute after:inset-y-0 after:left-2 after:border-l last:after:hidden"
      )}
    >
      <div className="flex items-start gap-2 py-0.5">
        <StatusIcon status={node.status} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <span className="sr-only">{node.status}: </span>
            <span
              className={cn(
                "shrink-0 font-medium",
                node.status === "failed" && "text-destructive",
                node.status === "cancelled" &&
                  "text-muted-foreground line-through"
              )}
            >
              {node.name}
            </span>
            {node.task && (
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                {node.task}
              </span>
            )}
            {meta.length > 0 && (
              <span className="ml-auto shrink-0 pl-2 font-mono text-xs text-muted-foreground tabular-nums">
                {meta.join(" · ")}
              </span>
            )}
          </div>
          {node.status === "running" && node.activity && (
            <p className="m-0 truncate font-mono text-xs text-muted-foreground">
              {node.activity}
            </p>
          )}
        </div>
      </div>

      {node.children && node.children.length > 0 && (
        <ul className="m-0 list-none p-0">
          {node.children.map((child) => (
            <AgentItem key={child.id} node={child} />
          ))}
        </ul>
      )}
    </li>
  )
}

function StatusIcon({ status }: { status: AgentStatus }) {
  const className = "mt-0.5 size-4 shrink-0"

  switch (status) {
    case "running":
      return (
        <LoaderCircleIcon
          aria-hidden
          className={cn(className, "motion-safe:animate-spin")}
        />
      )
    case "done":
      return <CircleCheckIcon aria-hidden className={className} />
    case "failed":
      return (
        <CircleXIcon
          aria-hidden
          className={cn(className, "text-destructive")}
        />
      )
    case "cancelled":
      return (
        <BanIcon
          aria-hidden
          className={cn(className, "text-muted-foreground")}
        />
      )
    default:
      return (
        <CircleDashedIcon
          aria-hidden
          className={cn(className, "text-muted-foreground")}
        />
      )
  }
}

/** How many agents are in the tree, in total and by status. */
export function countStatuses(root: AgentNode) {
  const counts: Record<AgentStatus | "total", number> = {
    total: 0,
    queued: 0,
    running: 0,
    done: 0,
    failed: 0,
    cancelled: 0,
  }

  const visit = (node: AgentNode) => {
    counts.total += 1
    counts[node.status] += 1
    node.children?.forEach(visit)
  }

  visit(root)
  return counts
}

/** `850ms`, `4.2s`, `1m 5s`. */
export function formatDuration(ms: number) {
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

/** `850`, `9.2k`, `150k`. */
export function formatTokens(tokens: number) {
  if (tokens < 1000) {
    return String(Math.round(tokens))
  }

  const thousands = tokens / 1000
  return `${thousands < 100 ? Number(thousands.toFixed(1)) : Math.round(thousands)}k`
}

function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}
