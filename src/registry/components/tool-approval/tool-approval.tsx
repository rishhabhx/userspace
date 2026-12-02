"use client"

import * as React from "react"
import {
  CheckIcon,
  EyeIcon,
  GlobeIcon,
  PencilIcon,
  ShieldAlertIcon,
  ShieldIcon,
  TerminalIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type ToolEffect = {
  kind: "read" | "write" | "delete" | "network" | "run"
  /** A path, a host or a command. */
  target: string
}

export type ToolDecision = "allow-once" | "allow-always" | "deny"

export type ToolApprovalOptions = {
  tool: string
  description?: string
  input: Record<string, unknown>
  /** What running it would touch. */
  effects?: ToolEffect[]
  risk?: "low" | "medium" | "high"
  /** Lets the person change the input before allowing it. */
  editable?: boolean
  /** Shows the outcome instead of the question. */
  decision?: ToolDecision
  onDecision?: (decision: ToolDecision, input: Record<string, unknown>) => void
  className?: string
}

const EFFECTS: Record<
  ToolEffect["kind"],
  { icon: React.ReactNode; verb: string }
> = {
  read: { icon: <EyeIcon />, verb: "Reads" },
  write: { icon: <PencilIcon />, verb: "Writes" },
  delete: { icon: <Trash2Icon />, verb: "Deletes" },
  network: { icon: <GlobeIcon />, verb: "Reaches" },
  run: { icon: <TerminalIcon />, verb: "Runs" },
}

const RISK = {
  low: "border-border text-muted-foreground",
  medium: "border-amber-500/40 text-amber-700 dark:text-amber-300",
  high: "border-red-500/40 text-red-700 dark:text-red-300",
}

const DECISIONS: Record<ToolDecision, string> = {
  "allow-once": "Allowed once",
  "allow-always": "Always allowed",
  deny: "Denied",
}

/**
 * An agent asking to run a tool: what it is, what it would touch and the
 * input it wants to pass, which the person can change before saying yes.
 */
export function ToolApproval({
  tool,
  description,
  input,
  effects = [],
  risk = "low",
  editable = true,
  decision: decisionProp,
  onDecision,
  className,
}: ToolApprovalOptions) {
  const original = React.useMemo(() => JSON.stringify(input, null, 2), [input])
  const [text, setText] = React.useState(original)
  const [ownDecision, setOwnDecision] = React.useState<ToolDecision>()
  const titleId = React.useId()
  const inputId = React.useId()

  const decision = decisionProp ?? ownDecision
  const parsed = parseInput(text)
  const edited = text !== original

  const decide = (next: ToolDecision) => {
    if (next !== "deny" && !parsed.ok) return
    setOwnDecision(next)
    onDecision?.(next, parsed.ok ? parsed.value : input)
  }

  if (decision) {
    return (
      <div
        data-slot="tool-approval"
        data-decision={decision}
        role="status"
        className={cn(
          "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm",
          className
        )}
      >
        {decision === "deny" ? (
          <XIcon aria-hidden className="size-4 text-red-500" />
        ) : (
          <CheckIcon aria-hidden className="size-4 text-emerald-500" />
        )}
        <span>
          {DECISIONS[decision]}: <span className="font-mono">{tool}</span>
        </span>
        {edited && decision !== "deny" && (
          <span className="ml-auto rounded-sm border px-1 font-mono text-[0.625rem] text-muted-foreground">
            input edited
          </span>
        )}
      </div>
    )
  }

  return (
    <section
      data-slot="tool-approval"
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col gap-3 rounded-xl border bg-card p-4 text-sm text-card-foreground",
        className
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault()
          decide("deny")
        } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault()
          decide("allow-once")
        }
      }}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span
            aria-hidden
            className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md bg-muted [&_svg]:size-4"
          >
            {risk === "low" ? <ShieldIcon /> : <ShieldAlertIcon />}
          </span>
          <div className="grid min-w-0 gap-0.5">
            <h3 id={titleId} className="m-0 text-sm font-medium">
              Allow <span className="font-mono">{tool}</span>?
            </h3>
            {description && (
              <p className="m-0 text-xs text-pretty text-muted-foreground">
                {description}
              </p>
            )}
          </div>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[0.6875rem]",
            RISK[risk]
          )}
        >
          {risk} risk
        </span>
      </header>

      {effects.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1 p-0">
          {effects.map((effect) => (
            <li
              key={`${effect.kind}-${effect.target}`}
              className="flex min-w-0 items-center gap-2 text-xs"
            >
              <span
                aria-hidden
                className={cn(
                  "shrink-0 [&_svg]:size-3.5",
                  effect.kind === "delete"
                    ? "text-red-500"
                    : "text-muted-foreground"
                )}
              >
                {EFFECTS[effect.kind].icon}
              </span>
              <span className="text-muted-foreground">
                {EFFECTS[effect.kind].verb}
              </span>
              <code className="truncate font-mono">{effect.target}</code>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={inputId} className="text-xs text-muted-foreground">
            Input
          </label>
          {edited && (
            <button
              type="button"
              onClick={() => setText(original)}
              className="rounded-sm text-xs text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Reset
            </button>
          )}
        </div>
        <textarea
          id={inputId}
          value={text}
          readOnly={!editable}
          spellCheck={false}
          rows={Math.min(12, text.split("\n").length)}
          aria-invalid={!parsed.ok || undefined}
          aria-describedby={!parsed.ok ? `${inputId}-error` : undefined}
          onChange={(event) => setText(event.target.value)}
          className="w-full resize-y rounded-md border bg-muted/40 p-2.5 font-mono text-xs/relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-red-500"
        />
        {!parsed.ok && (
          <p
            id={`${inputId}-error`}
            className="m-0 text-xs text-red-600 dark:text-red-400"
          >
            {parsed.error}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => decide("deny")}
          className="inline-flex h-8 items-center gap-2 rounded-md px-3 text-xs font-medium text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          Deny
          <Kbd>Esc</Kbd>
        </button>
        <button
          type="button"
          disabled={!parsed.ok}
          onClick={() => decide("allow-always")}
          className="inline-flex h-8 items-center rounded-md border px-3 text-xs font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40"
        >
          Always allow
        </button>
        <button
          type="button"
          disabled={!parsed.ok}
          onClick={() => decide("allow-once")}
          className="inline-flex h-8 items-center gap-2 rounded-md bg-foreground px-3 text-xs font-medium text-background outline-none hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40"
        >
          Allow once
          <Kbd inverted>Ctrl ↵</Kbd>
        </button>
      </div>
    </section>
  )
}

function Kbd({
  inverted = false,
  children,
}: {
  inverted?: boolean
  children: React.ReactNode
}) {
  return (
    <kbd
      aria-hidden
      className={cn(
        "rounded-sm px-1 font-sans text-[0.625rem]",
        inverted ? "bg-background/20" : "bg-muted"
      )}
    >
      {children}
    </kbd>
  )
}

export type ParsedInput =
  | { ok: true; value: Record<string, unknown> }
  | { ok: false; error: string }

/** Reads edited input, which must stay a JSON object. */
export function parseInput(text: string): ParsedInput {
  try {
    const value: unknown = JSON.parse(text)

    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      return { ok: false, error: "The input must be a JSON object." }
    }

    return { ok: true, value: value as Record<string, unknown> }
  } catch (error) {
    return {
      ok: false,
      error: `Not valid JSON: ${error instanceof Error ? error.message : String(error)}`,
    }
  }
}
