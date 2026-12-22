"use client"

import * as React from "react"
import { DiffReview, type ReviewDecisions, type ReviewStatus } from "@/components/ai/diff-review"
import { PAYMENT_FILES } from "./payments"

export default function DiffReviewNarrow() {
  const [decisions, setDecisions] = React.useState<ReviewDecisions>({
    "charge-key": { verdict: "kept" },
    "charge-retry": { verdict: "kept" },
    "refund-key": { verdict: "discarded", comment: "Two refunds of the same amount are allowed. Use the refund id." },
  })
  const [status, setStatus] = React.useState<ReviewStatus>("reviewing")
  return (
    <div className="flex h-[560px] w-full max-w-[340px] flex-col">
      <DiffReview
        title="Stop charging twice when a payment times out"
        files={PAYMENT_FILES.slice(1)}
        decisions={decisions}
        onDecisionsChange={setDecisions}
        status={status}
        onApply={() => {
          setStatus("applying")
          setTimeout(() => setStatus("applied"), 1200)
        }}
        onUndo={() => setStatus("reviewing")}
      />
    </div>
  )
}
