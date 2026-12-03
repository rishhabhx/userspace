"use client"

import { useState } from "react"

import type { ToolDecision } from "@/registry/components/tool-approval"
import { ToolApproval } from "@/registry/components/tool-approval"

/** An illustration: deciding here sends nothing anywhere. */
export default function ToolApprovalDemo() {
  const [round, setRound] = useState(0)
  const [decided, setDecided] = useState<ToolDecision>()

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-3">
      <ToolApproval
        key={round}
        className="w-full"
        tool="issue_refund"
        description="Refund an order to the card it was paid with."
        input={{
          order: "481277",
          amount: 42.5,
          currency: "GBP",
          reason: "Marked lost by the courier",
        }}
        effects={[
          { kind: "write", target: "orders/481277" },
          { kind: "network", target: "payments.example.com" },
        ]}
        risk="high"
        onDecision={setDecided}
      />
      {decided && (
        <button
          type="button"
          className="text-xs text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring/50"
          onClick={() => {
            setDecided(undefined)
            setRound((current) => current + 1)
          }}
        >
          Ask again
        </button>
      )}
    </div>
  )
}
