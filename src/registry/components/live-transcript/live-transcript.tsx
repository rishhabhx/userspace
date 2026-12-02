"use client"

import * as React from "react"
import { CheckIcon, LoaderIcon, WrenchIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export type TranscriptSpeaker = "caller" | "agent"

export type TranscriptEntry =
  | {
      kind: "speech"
      id: string
      speaker: TranscriptSpeaker
      text: string
      /** False while the words may still change. */
      final?: boolean
      /** Cut off by the other side. */
      interrupted?: boolean
      /** Milliseconds from the start of the call. */
      at?: number
    }
  | {
      kind: "tool"
      id: string
      name: string
      status: "running" | "done" | "failed"
      detail?: string
      ms?: number
      at?: number
    }
  | { kind: "silence"; id: string; ms: number; at?: number }

export type LiveTranscriptOptions = {
  entries: TranscriptEntry[]
  names?: Record<TranscriptSpeaker, string>
  /** Keeps the newest line in view unless the reader scrolled up. */
  follow?: boolean
  label?: string
  className?: string
}

/**
 * What both sides said as it is recognised, with interruptions, the agent's
 * tool calls and silences in line.
 */
export function LiveTranscript({
  entries,
  names = { caller: "Caller", agent: "Agent" },
  follow = true,
  label = "Transcript",
  className,
}: LiveTranscriptOptions) {
  const ref = React.useRef<HTMLOListElement>(null)
  const pinned = React.useRef(true)

  React.useLayoutEffect(() => {
    const list = ref.current
    if (follow && list && pinned.current) {
      list.scrollTop = list.scrollHeight
    }
  }, [entries, follow])

  return (
    <ol
      ref={ref}
      data-slot="live-transcript"
      role="log"
      aria-label={label}
      aria-relevant="additions"
      tabIndex={0}
      className={cn(
        "m-0 flex max-h-96 list-none flex-col gap-3 overflow-y-auto rounded-lg p-0 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
        className
      )}
      onScroll={(event) => {
        const list = event.currentTarget
        pinned.current =
          list.scrollHeight - list.scrollTop - list.clientHeight < 24
      }}
    >
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="grid grid-cols-[2.75rem_1fr] gap-x-3 motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0"
        >
          <span className="pt-0.5 font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
            {entry.at !== undefined ? formatTimestamp(entry.at) : ""}
          </span>
          <Entry entry={entry} names={names} />
        </li>
      ))}
    </ol>
  )
}

function Entry({
  entry,
  names,
}: {
  entry: TranscriptEntry
  names: Record<TranscriptSpeaker, string>
}) {
  if (entry.kind === "silence") {
    return (
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span aria-hidden className="h-px flex-1 border-t border-dashed" />
        {formatSeconds(entry.ms)} of silence
        <span aria-hidden className="h-px flex-1 border-t border-dashed" />
      </div>
    )
  }

  if (entry.kind === "tool") {
    return (
      <div className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-1.5 rounded-md border px-2 py-1 font-mono">
          <WrenchIcon aria-hidden className="size-3 shrink-0" />
          <span className="truncate text-foreground">{entry.name}</span>
          {entry.detail && <span className="truncate">{entry.detail}</span>}
          <ToolStatus status={entry.status} />
          {entry.ms !== undefined && entry.status !== "running" && (
            <span className="tabular-nums">{formatSeconds(entry.ms)}</span>
          )}
        </span>
      </div>
    )
  }

  const final = entry.final ?? true

  return (
    <div className="min-w-0">
      <span
        className={cn(
          "mr-2 font-mono text-xs",
          entry.speaker === "agent"
            ? "text-foreground"
            : "text-muted-foreground"
        )}
      >
        {names[entry.speaker]}
      </span>
      <span
        className={cn(
          "text-pretty",
          !final && "text-muted-foreground",
          entry.speaker === "caller" && final && "text-foreground/85"
        )}
      >
        {entry.text}
        {!final && (
          <span
            aria-hidden
            className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-foreground motion-safe:animate-pulse"
          />
        )}
        {entry.interrupted && (
          <>
            <span aria-hidden> —</span>
            <span className="ml-2 rounded-sm border border-red-500/40 px-1 font-mono text-[0.625rem] text-red-600 dark:text-red-400">
              cut off
            </span>
          </>
        )}
      </span>
    </div>
  )
}

function ToolStatus({ status }: { status: "running" | "done" | "failed" }) {
  if (status === "running") {
    return (
      <>
        <LoaderIcon
          aria-hidden
          className="size-3 shrink-0 motion-safe:animate-spin"
        />
        <span className="sr-only">running</span>
      </>
    )
  }

  if (status === "failed") {
    return (
      <>
        <XIcon aria-hidden className="size-3 shrink-0 text-red-500" />
        <span className="sr-only">failed</span>
      </>
    )
  }

  return (
    <>
      <CheckIcon aria-hidden className="size-3 shrink-0 text-emerald-500" />
      <span className="sr-only">done</span>
    </>
  )
}

/** `m:ss` from milliseconds. */
export function formatTimestamp(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`
}

export function formatSeconds(ms: number) {
  // Round first, so 9.96s reads as 10s rather than 10.0s.
  const tenths = Math.round(ms / 100) / 10
  return `${tenths < 10 ? tenths.toFixed(1) : Math.round(ms / 1000)}s`
}
