"use client"

import * as React from "react"
import { BudgetGate, type BudgetDecision } from "@/components/ai/budget-gate"

export default function BudgetGatePaused() {
  const [decision, setDecision] = React.useState<BudgetDecision | null>(null)
  const raised = decision?.type === "raise"
  const switched = decision?.type === "switch"
  return (
    <BudgetGate
      className="max-w-[460px]"
      state={{ type: decision === null ? "paused" : decision.type === "stop" ? "stopped" : "running" }}
      spent={5}
      limit={raised ? decision.limit : switched ? 5.5 : 5}
      toFinish={switched ? [0.3, 0.5] : [1.8, 2.6]}
      progress="6 of 9 market reports written"
      raiseTo={[8]}
      cheaper={{ model: "Claude Haiku", toFinish: [0.3, 0.5], tradeoff: "The last 3 reports will be shorter." }}
      keeps="6 reports and the source list"
      note={raised ? "You raised the limit from $5.00" : switched ? "Claude Haiku writes the last 3 reports" : undefined}
      warnAt={1}
      onDecide={setDecision}
    />
  )
}
