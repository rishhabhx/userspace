import * as React from "react"

import { cn } from "@/lib/utils"

export type TalkBalanceOptions = {
  /** Milliseconds each side spent talking, and with nobody talking. */
  agent: number
  caller: number
  silence: number
  /** Times each side started talking over the other. */
  interruptions?: { agent: number; caller: number }
  /** Milliseconds. */
  longestPause?: number
  /**
   * The share of talking the agent should keep to, from 0 to 1, such as
   * `[0.3, 0.6]`. Outside it, the share is flagged.
   */
  agentRange?: [number, number]
  names?: { agent: string; caller: string }
  label?: string
  className?: string
}

/** How a call is shared: who talks, how much silence, and who cuts in. */
export function TalkBalance({
  agent,
  caller,
  silence,
  interruptions,
  longestPause,
  agentRange = [0.3, 0.6],
  names = { agent: "Agent", caller: "Caller" },
  label = "Talk balance",
  className,
}: TalkBalanceOptions) {
  const [agentShare, callerShare, silenceShare] = shares([
    agent,
    caller,
    silence,
  ])
  const talking = agent + caller
  // Whole percents, so the warning never says 60% is outside 30 to 60%.
  const agentOfTalk = talking > 0 ? Math.round((agent / talking) * 100) : 0
  const [low, high] = agentRange.map((share) => Math.round(share * 100))
  const outOfRange = talking > 0 && (agentOfTalk < low! || agentOfTalk > high!)

  return (
    <section
      data-slot="talk-balance"
      aria-label={label}
      className={cn("flex flex-col gap-3 text-sm", className)}
    >
      <header className="flex items-baseline justify-between gap-4">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-xs text-muted-foreground tabular-nums">
          {formatDuration(agent + caller + silence)}
        </span>
      </header>

      <div className="flex flex-col gap-1.5">
        <div
          role="img"
          aria-label={`${names.agent} ${agentShare}%, ${names.caller} ${callerShare}%, silence ${silenceShare}%`}
          className="flex h-3 gap-0.5 overflow-hidden rounded-full"
        >
          <Bar className="bg-foreground" share={agentShare} />
          <Bar className="bg-muted-foreground/60" share={callerShare} />
          <Bar className="bg-muted" share={silenceShare} />
        </div>
        <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs">
          <Share dot="bg-foreground" name={names.agent} share={agentShare} />
          <Share
            dot="bg-muted-foreground/60"
            name={names.caller}
            share={callerShare}
          />
          <Share dot="bg-muted" name="Silence" share={silenceShare} />
        </div>
      </div>

      {outOfRange && (
        <p className="m-0 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs text-amber-700 dark:text-amber-300">
          {names.agent} has {agentOfTalk}% of the talking; aim for {low} to{" "}
          {high}%.
        </p>
      )}

      <dl className="m-0 grid grid-cols-3 gap-3 rounded-lg border p-3 max-sm:grid-cols-2">
        {interruptions && (
          <>
            <Stat label={`${names.agent} cut in`} value={interruptions.agent} />
            <Stat
              label={`${names.caller} cut in`}
              value={interruptions.caller}
            />
          </>
        )}
        {longestPause !== undefined && (
          <Stat label="Longest pause" value={formatDuration(longestPause)} />
        )}
      </dl>
    </section>
  )
}

function Bar({ className, share }: { className: string; share: number }) {
  return (
    <span
      className={cn(
        "h-full min-w-0 transition-[flex-grow] duration-500 ease-out motion-reduce:transition-none",
        className
      )}
      style={{ flexGrow: share, flexBasis: 0 }}
    />
  )
}

function Share({
  dot,
  name,
  share,
}: {
  dot: string
  name: string
  share: number
}) {
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span aria-hidden className={cn("size-2 rounded-xs", dot)} />
      {name}
      <span className="font-mono text-foreground tabular-nums">{share}%</span>
    </span>
  )
}

function Stat({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="truncate text-xs text-muted-foreground">{label}</dt>
      <dd className="m-0 font-mono text-base tabular-nums">{value}</dd>
    </div>
  )
}

/** Whole percentages that add up to 100, rounding the largest remainders up. */
export function shares(values: number[]) {
  const total = values.reduce((sum, value) => sum + value, 0)

  if (total <= 0) {
    return values.map(() => 0)
  }

  const exact = values.map((value) => (value / total) * 100)
  const floored = exact.map(Math.floor)
  let left = 100 - floored.reduce((sum, value) => sum + value, 0)

  const byRemainder = exact
    .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
    .sort((a, b) => b.remainder - a.remainder)

  for (const { index } of byRemainder) {
    if (left <= 0) break
    floored[index] += 1
    left -= 1
  }

  return floored
}

export function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000)
  const minutes = Math.floor(seconds / 60)
  return minutes > 0
    ? `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`
    : `${seconds}s`
}
