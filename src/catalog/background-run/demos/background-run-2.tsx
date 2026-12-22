"use client"

import * as React from "react"
import { BackgroundRun, type BackgroundRunState } from "@/components/ai/background-run"

const FAILED: BackgroundRunState = { type: "failed", reason: "The export from Fernwood CRM timed out twice.", done: 2, total: 5 }

export default function BackgroundRunBlocked() {
  const [retry, setRetry] = React.useState(false)
  const [answered, setAnswered] = React.useState(false)
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-2">
      <BackgroundRun
        title="Move 1,204 contacts to the new list"
        state={
          answered
            ? { type: "running", step: "Merging 17 duplicates", done: 3, total: 4, elapsed: "9 min", remaining: [1, 3] }
            : { type: "needs-you", question: "17 contacts appear twice. Merge them or keep both?", done: 3, total: 4, waiting: "35 min" }
        }
        onOpen={() => {}}
        onAnswer={() => setAnswered(true)}
      />
      <BackgroundRun
        title="Weekly pipeline report"
        state={retry ? { type: "running", step: "Exporting deals from Fernwood CRM", done: 2, total: 5, elapsed: "4 min" } : FAILED}
        onOpen={() => {}}
        onRetry={() => setRetry(true)}
      />
      <BackgroundRun title="Tag last month's support calls" state={{ type: "queued", ahead: 2 }} onOpen={() => {}} onCancel={() => {}} />
    </div>
  )
}
