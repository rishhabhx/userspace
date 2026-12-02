"use client"

import * as React from "react"
import { CheckIcon, CircleHelpIcon, QuoteIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type CallFieldStatus =
  | "waiting"
  | "listening"
  | "captured"
  | "confirmed"
  | "unclear"

export type CallField = {
  id: string
  label: string
  value?: string
  status?: CallFieldStatus
  /** The words in the transcript the value came from. */
  source?: string
  /** From 0 to 1. */
  confidence?: number
}

export type CallFieldsOptions = {
  fields: CallField[]
  /** Lets a person correct a value; the field then counts as confirmed. */
  onValueChange?: (id: string, value: string) => void
  label?: string
  className?: string
}

/**
 * The details an agent needs from a call, filling in as it hears them, each
 * tied to the words it came from.
 */
export function CallFields({
  fields,
  onValueChange,
  label = "Captured details",
  className,
}: CallFieldsOptions) {
  const captured = countCaptured(fields)

  return (
    <section
      data-slot="call-fields"
      aria-label={label}
      className={cn("flex flex-col gap-3 text-sm", className)}
    >
      <header className="flex items-center justify-between gap-4">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {captured} of {fields.length}
        </span>
      </header>

      <div
        aria-hidden
        className="flex h-1 gap-0.5 overflow-hidden rounded-full"
      >
        {fields.map((field) => (
          <span
            key={field.id}
            className={cn(
              "flex-1 transition-colors duration-300 motion-reduce:transition-none",
              statusOf(field) === "confirmed"
                ? "bg-foreground"
                : statusOf(field) === "captured"
                  ? "bg-foreground/50"
                  : statusOf(field) === "unclear"
                    ? "bg-amber-500"
                    : "bg-muted"
            )}
          />
        ))}
      </div>

      <dl className="m-0 flex flex-col divide-y rounded-lg border">
        {fields.map((field) => (
          <FieldRow
            key={field.id}
            field={field}
            onValueChange={onValueChange}
          />
        ))}
      </dl>
    </section>
  )
}

function FieldRow({
  field,
  onValueChange,
}: {
  field: CallField
  onValueChange?: (id: string, value: string) => void
}) {
  const status = statusOf(field)
  const inputId = React.useId()
  const hasValue = field.value !== undefined && field.value !== ""

  return (
    <div className="grid grid-cols-[minmax(0,8rem)_1fr_auto] items-start gap-x-3 gap-y-1 px-3 py-2.5 max-sm:grid-cols-[1fr_auto]">
      <dt className="pt-0.5 text-xs text-muted-foreground max-sm:col-span-2">
        {onValueChange ? (
          <label htmlFor={inputId}>{field.label}</label>
        ) : (
          field.label
        )}
      </dt>

      <dd className="m-0 flex min-w-0 flex-col gap-1">
        {onValueChange && hasValue ? (
          <input
            id={inputId}
            value={field.value}
            onChange={(event) => onValueChange(field.id, event.target.value)}
            className="-mx-1 rounded-sm bg-transparent px-1 font-medium outline-none hover:bg-muted focus-visible:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50"
          />
        ) : hasValue ? (
          // Keyed by value, so a new value fades in from the highlight.
          <span
            key={field.value}
            className="-mx-1 rounded-sm px-1 font-medium transition-[background-color] duration-700 motion-reduce:transition-none starting:bg-amber-500/25"
          >
            {field.value}
          </span>
        ) : (
          <span className="text-muted-foreground">
            {status === "listening" ? (
              <span className="motion-safe:animate-pulse">Listening…</span>
            ) : (
              "Not heard yet"
            )}
          </span>
        )}

        {field.source && (
          <span className="flex min-w-0 items-start gap-1.5 text-xs text-muted-foreground">
            <QuoteIcon aria-hidden className="mt-0.5 size-3 shrink-0" />
            <span className="sr-only">From the call: </span>
            <q className="truncate italic before:content-none after:content-none">
              {field.source}
            </q>
          </span>
        )}
      </dd>

      <dd className="m-0 flex items-center gap-2 pt-0.5 max-sm:col-start-2 max-sm:row-start-2">
        {field.confidence !== undefined && hasValue && (
          <span
            className={cn(
              "font-mono text-xs tabular-nums",
              field.confidence < 0.7
                ? "text-amber-600 dark:text-amber-400"
                : "text-muted-foreground"
            )}
          >
            <span className="sr-only">Confidence </span>
            {Math.round(field.confidence * 100)}%
          </span>
        )}
        <StatusIcon status={status} />
      </dd>
    </div>
  )
}

function StatusIcon({ status }: { status: CallFieldStatus }) {
  const label = {
    waiting: "waiting",
    listening: "listening",
    captured: "captured",
    confirmed: "confirmed with the caller",
    unclear: "unclear, needs checking",
  }[status]

  return (
    <span className="flex size-4 items-center justify-center" title={label}>
      {status === "confirmed" ? (
        <CheckIcon aria-hidden className="size-3.5 text-emerald-500" />
      ) : status === "unclear" ? (
        <CircleHelpIcon aria-hidden className="size-3.5 text-amber-500" />
      ) : (
        <span
          aria-hidden
          className={cn(
            "size-1.5 rounded-full",
            status === "captured"
              ? "bg-foreground/60"
              : status === "listening"
                ? "bg-foreground motion-safe:animate-pulse"
                : "border border-muted-foreground/50"
          )}
        />
      )}
      <span className="sr-only">{label}</span>
    </span>
  )
}

/** The status, worked out from the value when not given. */
export function statusOf(field: CallField): CallFieldStatus {
  if (field.status) {
    return field.status
  }

  return field.value ? "captured" : "waiting"
}

/** Fields with a value the agent is not unsure about. */
export function countCaptured(fields: CallField[]) {
  return fields.filter((field) => {
    const status = statusOf(field)
    return status === "captured" || status === "confirmed"
  }).length
}
