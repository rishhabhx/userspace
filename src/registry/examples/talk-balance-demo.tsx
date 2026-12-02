"use client"

import { TalkBalance } from "@/registry/components/talk-balance"
import { CALL_END, CALL_LINES } from "@/registry/examples/lib/call-script"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

/** An illustration, written by hand: no call is taking place. */
export default function TalkBalanceDemo() {
  const elapsed = useElapsed(CALL_END, 250)
  const stats = measure(elapsed)

  return (
    <TalkBalance
      className="w-full max-w-md"
      names={{ agent: "Ava", caller: "Caller" }}
      agentRange={[0.3, 0.55]}
      {...stats}
    />
  )
}

/** Talk time per side, silence and cut-ins up to `elapsed`. */
function measure(elapsed: number) {
  const spoken = CALL_LINES.filter((line) => line.start <= elapsed).map(
    (line) => ({ ...line, end: Math.min(line.end, elapsed) })
  )
  const talk = (speaker: "agent" | "caller") =>
    spoken
      .filter((line) => line.speaker === speaker)
      .reduce((sum, line) => sum + line.end - line.start, 0)

  // Silence and the longest pause, in 50ms steps.
  let silence = 0
  let pause = 0
  let longestPause = 0
  for (let t = 0; t < elapsed; t += 50) {
    const quiet = !spoken.some((line) => t >= line.start && t < line.end)
    pause = quiet ? pause + 50 : 0
    silence += quiet ? 50 : 0
    longestPause = Math.max(longestPause, pause)
  }

  let callerCutIns = 0
  let agentCutIns = 0
  for (const line of spoken) {
    const over = spoken.some(
      (other) =>
        other.speaker !== line.speaker &&
        other.start < line.start &&
        other.end > line.start
    )
    if (over && line.speaker === "caller") callerCutIns += 1
    if (over && line.speaker === "agent") agentCutIns += 1
  }

  return {
    agent: talk("agent"),
    caller: talk("caller"),
    silence,
    longestPause,
    interruptions: { agent: agentCutIns, caller: callerCutIns },
  }
}
