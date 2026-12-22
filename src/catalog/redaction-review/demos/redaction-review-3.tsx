"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { RedactionReview, findSensitive, type RedactionFinding, type RedactionStatus } from "@/components/ai/redaction-review"

const START = "Summarize the call with +47 22 85 50 50 and list who does what."

export default function RedactionReviewServer() {
  const [draft, setDraft] = React.useState(START)
  const [findings, setFindings] = React.useState<RedactionFinding[]>([])
  const [status, setStatus] = React.useState<RedactionStatus>("failed")
  const [sent, setSent] = React.useState("")
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  // Stands in for a scanner on your server.
  const scan = (text: string) => {
    clearTimeout(timer.current)
    setStatus("scanning")
    timer.current = setTimeout(() => {
      setFindings(findSensitive(text))
      setStatus("idle")
    }, 1200)
  }

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-2">
      <RedactionReview value={draft} findings={findings} status={status} onRetry={() => scan(draft)}>
        <Composer
          value={draft}
          onValueChange={(next) => {
            setDraft(next)
            if (next) scan(next)
          }}
          onSubmit={setSent}
          placeholder="Send while the check still runs"
        />
      </RedactionReview>
      <p aria-live="polite" className="truncate px-3 text-caption text-muted-foreground empty:hidden">
        {sent && `Sent: ${sent}`}
      </p>
    </div>
  )
}
