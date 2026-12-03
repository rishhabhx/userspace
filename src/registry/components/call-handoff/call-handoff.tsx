import * as React from "react"
import { BotIcon, CheckIcon, UserIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type HandoffMode = "warm" | "cold"

export type HandoffStatus =
  | "requested"
  | "ringing"
  | "briefing"
  | "connected"
  | "failed"

export type CallHandoffOptions = {
  /** The agent passing the call on. */
  from: string
  /** The person taking it. */
  to: { name: string; team?: string }
  /**
   * Warm: the agent briefs the person before the caller joins. Cold: the
   * caller goes straight through with the notes.
   */
  mode: HandoffMode
  status: HandoffStatus
  reason: string
  /** What the person is told about the call. */
  notes?: string[]
  /** Milliseconds the caller has waited so far. */
  waited?: number
  /** Shown while the handoff can still be stopped. */
  onCancel?: () => void
  label?: string
  className?: string
}

/** An agent passing a call to a person: why, what it tells them, and how far it got. */
export function CallHandoff({
  from,
  to,
  mode,
  status,
  reason,
  notes = [],
  waited,
  onCancel,
  label = "Handoff",
  className,
}: CallHandoffOptions) {
  const steps = handoffSteps(mode)
  const current = stepIndex(status, mode)
  const settled = status === "connected" || status === "failed"

  return (
    <section
      data-slot="call-handoff"
      aria-label={label}
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4 text-sm text-card-foreground",
        className
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium">{label}</span>
        <span className="rounded-md border px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
          {mode} transfer
        </span>
      </header>

      <div className="flex items-center gap-3">
        <Person icon={<BotIcon />} name={from} detail="Agent" />
        <div aria-hidden className="relative h-px flex-1 overflow-hidden">
          <span
            className={cn(
              "absolute inset-0 border-t-2",
              status === "connected"
                ? "border-solid border-emerald-500"
                : status === "failed"
                  ? "border-dashed border-red-500"
                  : "border-dashed border-muted-foreground/50"
            )}
          />
        </div>
        <Person
          icon={<UserIcon />}
          name={to.name}
          detail={to.team ?? "Person"}
          end
        />
      </div>

      <ol
        aria-label="Progress"
        className="m-0 grid list-none gap-2 p-0"
        style={{
          gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
        }}
      >
        {steps.map((step, index) => {
          const done = index < current || status === "connected"
          const active = index === current && !settled
          const failed = status === "failed" && index === current

          return (
            <li
              key={step}
              aria-current={active ? "step" : undefined}
              className="flex flex-col gap-1.5"
            >
              <span
                aria-hidden
                className={cn(
                  "h-1 rounded-full transition-colors duration-300 motion-reduce:transition-none",
                  failed
                    ? "bg-red-500"
                    : done
                      ? "bg-foreground"
                      : active
                        ? "bg-foreground/40 motion-safe:animate-pulse"
                        : "bg-muted"
                )}
              />
              <span
                className={cn(
                  "truncate text-xs",
                  done || active ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {step}
                {failed && <span className="sr-only">, failed</span>}
                {done && <span className="sr-only">, done</span>}
              </span>
            </li>
          )
        })}
      </ol>

      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Reason</span>
        <p className="m-0">{reason}</p>
      </div>

      {notes.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">
            {mode === "warm" ? "Briefing" : "Notes passed along"}
          </span>
          <ul className="m-0 flex list-disc flex-col gap-0.5 pl-4 marker:text-muted-foreground">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <footer className="flex items-center justify-between gap-4 border-t pt-3">
        <span
          aria-live="polite"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"
        >
          {status === "connected" ? (
            <CheckIcon aria-hidden className="size-3.5 text-emerald-500" />
          ) : status === "failed" ? (
            <XIcon aria-hidden className="size-3.5 text-red-500" />
          ) : null}
          {statusText(status, to.name)}
          {waited !== undefined && !settled && (
            <span className="font-mono tabular-nums">
              {" "}
              · caller waiting {Math.floor(waited / 1000)}s
            </span>
          )}
        </span>
        {onCancel && !settled && (
          <button
            type="button"
            onClick={onCancel}
            className="h-7 rounded-md px-2 text-xs text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            Cancel handoff
          </button>
        )}
      </footer>
    </section>
  )
}

function Person({
  icon,
  name,
  detail,
  end = false,
}: {
  icon: React.ReactNode
  name: string
  detail: string
  end?: boolean
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2",
        end && "flex-row-reverse text-right"
      )}
    >
      <span
        aria-hidden
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted [&_svg]:size-4"
      >
        {icon}
      </span>
      <span className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{name}</span>
        <span className="truncate text-xs text-muted-foreground">{detail}</span>
      </span>
    </div>
  )
}

/** Only a warm transfer briefs the person before connecting. */
export function handoffSteps(mode: HandoffMode) {
  return mode === "warm"
    ? ["Requested", "Ringing", "Briefing", "Connected"]
    : ["Requested", "Ringing", "Connected"]
}

/** The step a status is on; a failure stays on the step it failed at. */
export function stepIndex(
  status: HandoffStatus,
  mode: HandoffMode,
  failedAt: Exclude<HandoffStatus, "failed" | "connected"> = "ringing"
) {
  const steps = handoffSteps(mode).map((step) => step.toLowerCase())
  const index = steps.indexOf(status === "failed" ? failedAt : status)
  return index === -1 ? 0 : index
}

function statusText(status: HandoffStatus, name: string) {
  switch (status) {
    case "requested":
      return "Finding someone"
    case "ringing":
      return `Ringing ${name}`
    case "briefing":
      return `Briefing ${name}`
    case "connected":
      return `${name} has the call`
    case "failed":
      return `${name} did not answer`
  }
}
