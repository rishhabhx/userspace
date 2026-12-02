"use client"

import { useEffect, useState } from "react"

import type { CallStatus } from "@/registry/components/call-console"
import { CallConsole } from "@/registry/components/call-console"

/** An illustration: the buttons work, but no call is taking place. */
export default function CallConsoleDemo() {
  const [status, setStatus] = useState<CallStatus>("ringing")
  const [muted, setMuted] = useState(false)
  const [agent, setAgent] = useState({ name: "Ava", detail: "Voice agent" })
  const [elapsed, setElapsed] = useState(0)
  const [speaking, setSpeaking] = useState<"caller" | "agent" | null>(null)

  // Picks up after a moment, then the call clock runs while it is live.
  useEffect(() => {
    if (status !== "ringing") return
    const timer = setTimeout(() => setStatus("connected"), 1800)
    return () => clearTimeout(timer)
  }, [status])

  useEffect(() => {
    if (status === "ringing" || status === "ended") return

    const interval = setInterval(() => {
      setElapsed((current) => current + 1000)
      // Turns pass back and forth every few seconds.
      setSpeaking((current) =>
        Math.random() < 0.35
          ? current === "agent"
            ? "caller"
            : "agent"
          : current
      )
    }, 1000)

    return () => clearInterval(interval)
  }, [status])

  useEffect(() => {
    if (status !== "transferring") return
    const timer = setTimeout(() => {
      setAgent({ name: "Priya Shah", detail: "Billing team" })
      setStatus("connected")
    }, 2500)
    return () => clearTimeout(timer)
  }, [status])

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3">
      <CallConsole
        className="w-full"
        status={status}
        caller={{ name: "Jordan Lee", detail: "+1 555 0142" }}
        agent={agent}
        elapsed={elapsed}
        speaking={status === "on-hold" ? null : speaking}
        muted={muted}
        onMutedChange={setMuted}
        onHoldChange={(hold) => setStatus(hold ? "on-hold" : "connected")}
        onTransfer={() => setStatus("transferring")}
        onHangUp={() => setStatus("ended")}
      />
      {status === "ended" && (
        <button
          type="button"
          className="text-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
          onClick={() => {
            setElapsed(0)
            setMuted(false)
            setSpeaking(null)
            setAgent({ name: "Ava", detail: "Voice agent" })
            setStatus("ringing")
          }}
        >
          Call again
        </button>
      )}
    </div>
  )
}
