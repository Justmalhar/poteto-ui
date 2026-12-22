"use client"

import * as React from "react"
import { DiffReview, type ReviewStatus } from "@/components/ai/diff-review"
import { PAYMENT_FILES } from "./payments"

export default function DiffReviewPayments() {
  const [status, setStatus] = React.useState<ReviewStatus>("reviewing")
  return (
    <div className="flex h-[620px] w-full max-w-[760px] flex-col">
      <DiffReview
        title="Stop charging twice when a payment times out"
        files={PAYMENT_FILES}
        defaultDecisions={{ "charge-key": { verdict: "kept" }, "test-skip": { verdict: "discarded", comment: "Set the clock in the test instead of skipping it." } }}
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
