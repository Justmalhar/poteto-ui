"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { RedactionReview, findSensitive } from "@/components/ai/redaction-review"

export default function RedactionReviewNarrow() {
  const [draft, setDraft] = React.useState("Call Jonas on (555) 010-4477 about the invoice")
  return (
    <RedactionReview value={draft} findings={findSensitive(draft)} className="max-w-[300px]" onOverride={() => {}}>
      <Composer value={draft} onValueChange={setDraft} />
    </RedactionReview>
  )
}
