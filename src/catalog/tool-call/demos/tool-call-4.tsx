"use client"

import * as React from "react"
import { DatabaseIcon, FileTextIcon, FolderSyncIcon } from "lucide-react"
import { ToolCall } from "@/components/ai/tool-call"

const TOTAL = 1200

export default function ToolCallInFlight() {
  const [files, setFiles] = React.useState(804)
  const [paused, setPaused] = React.useState(true)

  React.useEffect(() => {
    if (paused || files >= TOTAL) return
    const timer = setTimeout(() => setFiles((n) => Math.min(TOTAL, n + 33)), 200)
    return () => clearTimeout(timer)
  }, [paused, files])

  return (
    <div className="flex w-full max-w-lg flex-col gap-2 rounded-xl bg-card p-5">
      <ToolCall
        name="Create file"
        icon={<FileTextIcon />}
        description="docs/refund-policy.md"
        status="pending"
        args={'{\n  "path": "docs/refund-policy.md",\n  "content": "Refunds are open for 30 days after delivery. A person checks every request over'}
        argsStreaming
        defaultOpen
      />
      <ToolCall name="Embed documents" icon={<DatabaseIcon />} description="Help center, English" status="running" progress={34} progressLabel="412 of 1,200 pages" />
      <ToolCall
        name="Sync shared drive"
        icon={<FolderSyncIcon />}
        description="Finance, read only"
        status={files >= TOTAL ? "done" : paused ? "paused" : "running"}
        duration={files >= TOTAL ? 41.6 : undefined}
        progress={(files / TOTAL) * 100}
        progressLabel={paused ? "Waiting for the nightly backup to finish" : `${files.toLocaleString("en-US")} of 1,200 files`}
        onResume={() => setPaused(false)}
      />
    </div>
  )
}
