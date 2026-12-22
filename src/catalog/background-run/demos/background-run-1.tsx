"use client"

import * as React from "react"
import { FileSpreadsheetIcon, FileTextIcon } from "lucide-react"
import { BackgroundRun } from "@/components/ai/background-run"
import { Message } from "@/components/ai/message"
import { RunRow } from "@/components/ai/run-card"

export default function BackgroundRunThread() {
  const [notify, setNotify] = React.useState(true)
  const [collected, setCollected] = React.useState(false)
  const [cancelled, setCancelled] = React.useState(false)
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-4 rounded-xl bg-card p-4">
      <Message role="user" animate={false}>
        Compare warranty terms across our 38 suppliers, and check which contracts renew before March.
      </Message>
      <Message role="assistant" animate={false}>
        Both will take a while. You can close this tab, they keep running.
      </Message>
      <div className="flex flex-col gap-2">
        <BackgroundRun
          title="Contracts that renew before March"
          state={{ type: "finished", summary: "6 of 38 contracts renew. Two need 60 days of notice.", at: "9:42 AM", took: "24 min", away: true, collected }}
          onOpen={() => {}}
          onCollect={() => setCollected(true)}
        >
          <RunRow icon={<FileSpreadsheetIcon aria-hidden className="size-4 text-ink-3" />} title="renewals-q1.xlsx" meta="6 rows" />
          <RunRow icon={<FileTextIcon aria-hidden className="size-4 text-ink-3" />} title="notice-letters.docx" meta="2 drafts" />
        </BackgroundRun>
        <BackgroundRun
          title="Warranty terms by supplier"
          state={cancelled ? { type: "cancelled", done: 3, total: 6 } : { type: "running", step: "Reading supplier 21 of 38, Halvorsen Marine", done: 3, total: 6, elapsed: "11 min", remaining: [6, 10] }}
          notify={notify}
          onNotifyChange={setNotify}
          onOpen={() => {}}
          onCancel={() => setCancelled(true)}
          onRetry={() => setCancelled(false)}
        />
      </div>
    </div>
  )
}
