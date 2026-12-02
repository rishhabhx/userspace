"use client"

import { ConversationLanes } from "@/registry/components/conversation-lanes"
import { CALL_END, CALL_LINES } from "@/registry/examples/lib/call-script"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

/** An illustration, written by hand: no call is taking place. */
export default function ConversationLanesDemo() {
  const elapsed = useElapsed(CALL_END)

  return (
    <ConversationLanes
      className="w-full max-w-2xl"
      now={elapsed}
      duration={CALL_END}
      names={{ caller: "Caller", agent: "Ava" }}
      segments={CALL_LINES.map((line) => ({
        speaker: line.speaker,
        start: line.start,
        end: elapsed >= line.end ? line.end : undefined,
        text: line.text,
      }))}
    />
  )
}
