"use client"

import * as React from "react"
import { ExtractionReview, type ExtractionField } from "@/components/generative/extraction-review"
import { officeLease } from "@/components/generative/extraction-review-data"

const validate = (field: ExtractionField, value: string) =>
  field.id === "end" && !/^\d{1,2} [A-Z][a-z]{2} \d{4}$/.test(value) ? "Use a date like 28 Feb 2030." : undefined

export default function ExtractionReviewLease() {
  const [status, setStatus] = React.useState<"review" | "saving" | "saved" | "failed">("review")
  const [tried, setTried] = React.useState(false)

  React.useEffect(() => {
    if (status !== "saving") return
    const timer = setTimeout(() => {
      setStatus(tried ? "saved" : "failed")
      setTried(true)
    }, 1200)
    return () => clearTimeout(timer)
  }, [status, tried])

  return (
    <div className="w-full max-w-3xl rounded-xl bg-card p-3 @md:p-5">
      <ExtractionReview data={officeLease} status={status} validate={validate} acceptLabel="Save the terms" onAccept={() => setStatus("saving")} />
    </div>
  )
}
