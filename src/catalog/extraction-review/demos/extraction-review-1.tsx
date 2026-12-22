"use client"

import * as React from "react"
import { ExtractionReview } from "@/components/generative/extraction-review"
import { supplierInvoice } from "@/components/generative/extraction-review-data"

export default function ExtractionReviewInvoice() {
  const [status, setStatus] = React.useState<"review" | "saved">("review")
  return (
    <div className="flex w-full max-w-3xl flex-col gap-3 rounded-xl bg-card p-3 @md:p-5">
      <p className="text-prose font-normal text-foreground">I read the invoice. Five fields are clear, and three need your eyes before I book it.</p>
      <ExtractionReview data={supplierInvoice} status={status} acceptLabel="Book the invoice" onAccept={() => setStatus("saved")} />
    </div>
  )
}
