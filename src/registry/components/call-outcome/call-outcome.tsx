"use client"

import * as React from "react"
import {
  ArrowUpRightIcon,
  CalendarCheckIcon,
  CircleCheckIcon,
  CircleXIcon,
  PhoneMissedIcon,
  VoicemailIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type CallOutcomeKind =
  | "resolved"
  | "booked"
  | "escalated"
  | "voicemail"
  | "no-answer"
  | "failed"

export type FollowUp = {
  id: string
  text: string
  /** Such as "Tomorrow" or "Fri 12 Dec". */
  due?: string
  done?: boolean
}

export type CallOutcomeOptions = {
  outcome: CallOutcomeKind
  /** One or two sentences on what happened. */
  summary?: string
  details?: { label: string; value: string }[]
  followUps?: FollowUp[]
  onFollowUpChange?: (id: string, done: boolean) => void
  /** Milliseconds. */
  duration?: number
  /** Such as "Today, 14:32". */
  endedAt?: string
  label?: string
  className?: string
}

const OUTCOMES: Record<
  CallOutcomeKind,
  { label: string; icon: React.ReactNode; tone: string }
> = {
  resolved: {
    label: "Resolved",
    icon: <CircleCheckIcon />,
    tone: "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  booked: {
    label: "Booked",
    icon: <CalendarCheckIcon />,
    tone: "text-emerald-600 dark:text-emerald-400 border-emerald-500/30 bg-emerald-500/10",
  },
  escalated: {
    label: "Escalated",
    icon: <ArrowUpRightIcon />,
    tone: "text-sky-600 dark:text-sky-400 border-sky-500/30 bg-sky-500/10",
  },
  voicemail: {
    label: "Left voicemail",
    icon: <VoicemailIcon />,
    tone: "text-amber-600 dark:text-amber-400 border-amber-500/30 bg-amber-500/10",
  },
  "no-answer": {
    label: "No answer",
    icon: <PhoneMissedIcon />,
    tone: "text-muted-foreground border-border bg-muted/50",
  },
  failed: {
    label: "Failed",
    icon: <CircleXIcon />,
    tone: "text-red-600 dark:text-red-400 border-red-500/30 bg-red-500/10",
  },
}

/** What a call came to: the result, the details captured and what happens next. */
export function CallOutcome({
  outcome,
  summary,
  details = [],
  followUps = [],
  onFollowUpChange,
  duration,
  endedAt,
  label = "Call outcome",
  className,
}: CallOutcomeOptions) {
  const { label: outcomeLabel, icon, tone } = OUTCOMES[outcome]
  const [ownDone, setOwnDone] = React.useState<Record<string, boolean>>({})
  const isDone = (item: FollowUp) => ownDone[item.id] ?? item.done ?? false

  return (
    <section
      data-slot="call-outcome"
      aria-label={label}
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4 text-sm text-card-foreground",
        className
      )}
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium [&_svg]:size-3.5",
            tone
          )}
        >
          <span aria-hidden className="contents">
            {icon}
          </span>
          {outcomeLabel}
        </span>
        <span className="flex gap-3 font-mono text-xs text-muted-foreground tabular-nums">
          {duration !== undefined && <span>{formatDuration(duration)}</span>}
          {endedAt && <span>{endedAt}</span>}
        </span>
      </header>

      {summary && <p className="m-0 text-pretty">{summary}</p>}

      {details.length > 0 && (
        <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-3 rounded-lg bg-muted/40 p-3 max-sm:grid-cols-1">
          {details.map((detail) => (
            <div key={detail.label} className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs text-muted-foreground">{detail.label}</dt>
              <dd className="m-0 truncate font-medium">{detail.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {followUps.length > 0 && (
        <fieldset className="m-0 flex flex-col gap-1 border-0 p-0">
          <legend className="mb-1 p-0 text-xs text-muted-foreground">
            Follow-ups
          </legend>
          {followUps.map((item) => {
            const done = isDone(item)

            return (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-2.5 rounded-md p-1.5 hover:bg-muted/50"
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={(event) => {
                    setOwnDone((current) => ({
                      ...current,
                      [item.id]: event.target.checked,
                    }))
                    onFollowUpChange?.(item.id, event.target.checked)
                  }}
                  className="mt-0.5 size-4 shrink-0 accent-foreground"
                />
                <span
                  className={cn(
                    "flex-1 transition-colors",
                    done && "text-muted-foreground line-through"
                  )}
                >
                  {item.text}
                </span>
                {item.due && (
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {item.due}
                  </span>
                )}
              </label>
            )
          })}
        </fieldset>
      )}
    </section>
  )
}

export function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  return minutes > 0 ? `${minutes}m ${seconds % 60}s` : `${seconds}s`
}
