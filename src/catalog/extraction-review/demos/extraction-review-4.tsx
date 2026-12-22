"use client"

import * as React from "react"
import { ExtractionReview, type ExtractionResult } from "@/components/generative/extraction-review"
import { lunchReceipt } from "@/components/generative/extraction-review-data"

export default function ExtractionReviewReceipt() {
  const [result, setResult] = React.useState<ExtractionResult>()
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 rounded-xl bg-card p-3">
      <ExtractionReview data={lunchReceipt} status={result ? "saved" : "review"} acceptLabel="Add to expenses" onAccept={setResult} />
      {result && (
        <p className="px-1 text-ui font-medium text-muted-foreground">
          {result.corrections.length > 0 ? `Sent back as a test case: tip was ${result.corrections[0].from}, now ${result.corrections[0].to}.` : "Nothing needed correcting."}
        </p>
      )}
    </div>
  )
}
