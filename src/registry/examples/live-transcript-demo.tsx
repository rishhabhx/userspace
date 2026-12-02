"use client"

import type { TranscriptEntry } from "@/registry/components/live-transcript"
import { LiveTranscript } from "@/registry/components/live-transcript"
import {
  CALL_END,
  CALL_LINES,
  CALL_TOOLS,
  wordsSoFar,
} from "@/registry/examples/lib/call-script"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

/** An illustration, written by hand: no call is taking place. */
export default function LiveTranscriptDemo() {
  const elapsed = useElapsed(CALL_END)

  return (
    <LiveTranscript
      className="h-80 w-full max-w-xl"
      names={{ caller: "Caller", agent: "Ava" }}
      entries={entriesAt(elapsed)}
    />
  )
}

function entriesAt(elapsed: number): TranscriptEntry[] {
  const entries: (TranscriptEntry & { at: number })[] = []

  CALL_LINES.forEach((line, index) => {
    if (line.start > elapsed) return

    entries.push({
      kind: "speech",
      id: `line-${index}`,
      speaker: line.speaker,
      text: elapsed >= line.end ? line.text : wordsSoFar(line, elapsed),
      final: elapsed >= line.end,
      interrupted: line.interrupted && elapsed >= line.end,
      at: line.start,
    })
  })

  CALL_TOOLS.forEach((tool) => {
    if (tool.start > elapsed) return

    entries.push({
      kind: "tool",
      id: tool.name,
      name: tool.name,
      detail: tool.detail,
      status: elapsed >= tool.end ? "done" : "running",
      ms: tool.end - tool.start,
      at: tool.start,
    })
  })

  // The pause while the order was looked up.
  if (elapsed >= 16300) {
    entries.push({ kind: "silence", id: "pause", ms: 2500, at: 13850 })
  }

  return entries.sort((a, b) => a.at - b.at)
}
