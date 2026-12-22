"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { RedactionReview, findSensitive } from "@/components/ai/redaction-review"

export default function RedactionReviewBlocked() {
  const [draft, setDraft] = React.useState("Refund 5555 5555 5555 4444 and confirm to billing@harbor.example")
  const findings = findSensitive(draft).map((finding) => (finding.kind === "Card number" ? { ...finding, blockedBy: "PII redaction" } : finding))
  return (
    <RedactionReview value={draft} findings={findings} className="max-w-[560px]" onOverride={() => {}}>
      <Composer value={draft} onValueChange={setDraft} />
    </RedactionReview>
  )
}
