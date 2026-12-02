"use client"

import type { Turn } from "@/registry/components/turn-latency"
import { TurnLatency } from "@/registry/components/turn-latency"
import { useElapsed } from "@/registry/examples/lib/use-elapsed"

/** Made-up timings, written by hand; one turn lands every 700ms. */
const TURNS: Turn[] = [
  turn("my order was meant to come Tuesday", [220, 90, 310, 120]),
  turn("it's four eight one two seven seven", [330, 110, 240, 110]),
  turn("can you just tell me when", [250, 90, 1240, 170]),
  turn("tomorrow is fine", [200, 80, 260, 110]),
  turn("and the tracking link?", [240, 100, 340, 140]),
  turn("great, thank you", [190, 70, 240, 110]),
  turn("actually, one more thing", [210, 90, 300, 120]),
  turn("can I change the address?", [220, 100, 290, 120]),
]

export default function TurnLatencyDemo() {
  const elapsed = useElapsed(TURNS.length * 700)
  const shown = Math.min(TURNS.length, Math.floor(elapsed / 700) + 1)

  return (
    <TurnLatency
      className="w-full max-w-2xl"
      target={800}
      turns={TURNS.slice(0, shown)}
    />
  )
}

function turn(
  label: string,
  [endpointing, transcription, model, speech]: number[]
): Turn {
  return {
    id: label,
    label,
    stages: [
      { name: "End of speech", ms: endpointing! },
      { name: "Transcription", ms: transcription! },
      { name: "Model", ms: model! },
      { name: "Voice", ms: speech! },
    ],
  }
}
