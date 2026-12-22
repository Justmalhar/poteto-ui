"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { ExtractionReview, type ExtractionData } from "@/components/generative/extraction-review"
import { supplierInvoice } from "@/components/generative/extraction-review-data"

const total = supplierInvoice.fields.length

export default function ExtractionReviewReading() {
  const [run, setRun] = React.useState(0)
  const [found, setFound] = React.useState(3)

  React.useEffect(() => {
    if (found >= total) return
    const timer = setTimeout(() => setFound(found + 1), 900)
    return () => clearTimeout(timer)
  }, [found])

  const data: ExtractionData = {
    ...supplierInvoice,
    fields: supplierInvoice.fields.map((field, i) => (i < found ? field : { id: field.id, label: field.label, status: "reading" })),
  }

  return (
    <div className="w-full max-w-3xl rounded-xl bg-card p-3 @md:p-5">
      <ExtractionReview
        key={run}
        data={data}
        actions={
          <AnswerCardAction
            onClick={() => {
              setRun(run + 1)
              setFound(0)
            }}
          >
            <RotateCcwIcon data-icon="inline-start" aria-hidden />
            Read again
          </AnswerCardAction>
        }
      />
    </div>
  )
}
