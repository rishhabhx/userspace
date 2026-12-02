"use client"

import * as React from "react"
import {
  MicIcon,
  MicOffIcon,
  PauseIcon,
  PhoneForwardedIcon,
  PhoneOffIcon,
  PlayIcon,
} from "lucide-react"

import { cn } from "@/lib/utils"

export type CallStatus =
  | "ringing"
  | "connected"
  | "on-hold"
  | "transferring"
  | "ended"

export type CallParty = {
  name: string
  /** A number, a queue or a role. */
  detail?: string
}

export type CallConsoleOptions = {
  status: CallStatus
  caller: CallParty
  agent: CallParty
  /** Milliseconds since the call connected. */
  elapsed?: number
  speaking?: "caller" | "agent" | null
  muted?: boolean
  onMutedChange?: (muted: boolean) => void
  onHoldChange?: (onHold: boolean) => void
  onTransfer?: () => void
  onHangUp?: () => void
  label?: string
  className?: string
}

const STATUS_LABELS: Record<CallStatus, string> = {
  ringing: "Ringing",
  connected: "Connected",
  "on-hold": "On hold",
  transferring: "Transferring",
  ended: "Call ended",
}

const STATUS_DOTS: Record<CallStatus, string> = {
  ringing: "bg-amber-500 motion-safe:animate-pulse",
  connected: "bg-emerald-500",
  "on-hold": "bg-amber-500",
  transferring: "bg-sky-500 motion-safe:animate-pulse",
  ended: "bg-muted-foreground/50",
}

/** A live call between a caller and a voice agent, with the controls to steer it. */
export function CallConsole({
  status,
  caller,
  agent,
  elapsed,
  speaking = null,
  muted = false,
  onMutedChange,
  onHoldChange,
  onTransfer,
  onHangUp,
  label = "Call",
  className,
}: CallConsoleOptions) {
  const live = status !== "ended"
  const connected = status === "connected" || status === "on-hold"

  return (
    <section
      data-slot="call-console"
      aria-label={label}
      className={cn(
        "flex flex-col gap-4 rounded-xl border bg-card p-4 text-sm text-card-foreground",
        className
      )}
    >
      <header className="flex items-center justify-between gap-4">
        <p
          className="m-0 inline-flex items-center gap-2 font-medium"
          aria-live="polite"
        >
          <span
            aria-hidden
            className={cn("size-2 rounded-full", STATUS_DOTS[status])}
          />
          {STATUS_LABELS[status]}
        </p>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {elapsed !== undefined && status !== "ringing" ? (
            <>
              <span className="sr-only">Duration </span>
              {formatClock(elapsed)}
            </>
          ) : (
            "--:--"
          )}
        </span>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Party
          party={caller}
          role="Caller"
          speaking={live && speaking === "caller"}
          dimmed={!live}
        />
        <Party
          party={agent}
          role="Agent"
          speaking={live && speaking === "agent" && status === "connected"}
          dimmed={!live || status === "on-hold"}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ControlButton
          pressed={muted}
          disabled={!connected || !onMutedChange}
          onClick={() => onMutedChange?.(!muted)}
          icon={muted ? <MicOffIcon /> : <MicIcon />}
        >
          Mute
        </ControlButton>
        <ControlButton
          pressed={status === "on-hold"}
          disabled={!connected || !onHoldChange}
          onClick={() => onHoldChange?.(status !== "on-hold")}
          icon={status === "on-hold" ? <PlayIcon /> : <PauseIcon />}
        >
          Hold
        </ControlButton>
        <ControlButton
          disabled={status !== "connected" || !onTransfer}
          onClick={onTransfer}
          icon={<PhoneForwardedIcon />}
        >
          Transfer
        </ControlButton>
        <button
          type="button"
          disabled={!live || !onHangUp}
          onClick={onHangUp}
          className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md bg-red-600 px-3 text-xs font-medium text-white outline-none hover:bg-red-600/90 focus-visible:ring-2 focus-visible:ring-red-600/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-3.5"
        >
          <PhoneOffIcon aria-hidden />
          Hang up
        </button>
      </div>
    </section>
  )
}

function Party({
  party,
  role,
  speaking,
  dimmed,
}: {
  party: CallParty
  role: string
  speaking: boolean
  dimmed: boolean
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-lg border p-2.5 transition-[border-color,opacity] duration-200 motion-reduce:transition-none",
        speaking ? "border-foreground/40" : "border-border",
        dimmed && "opacity-50"
      )}
    >
      <span
        aria-hidden
        className={cn(
          "relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs",
          speaking &&
            "after:absolute after:-inset-1 after:rounded-full after:border-2 after:border-foreground/30 motion-safe:after:animate-ping"
        )}
      >
        {initials(party.name)}
      </span>
      <span className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{party.name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {speaking ? "Speaking" : (party.detail ?? role)}
        </span>
      </span>
    </div>
  )
}

function ControlButton({
  pressed,
  icon,
  children,
  ...props
}: {
  pressed?: boolean
  icon: React.ReactNode
} & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-accent aria-pressed:text-accent-foreground [&_svg]:size-3.5"
      {...props}
    >
      <span aria-hidden className="contents">
        {icon}
      </span>
      {children}
    </button>
  )
}

/** `m:ss`, or `h:mm:ss` past an hour. */
export function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = String(total % 60).padStart(2, "0")

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join("")
}
