"use client"

import { CopyIcon, ExternalLinkIcon, RotateCcwIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ToolCall, usePlayhead, type ToolCallStatus } from "@/components/ai/tool-call"

const ARGS = { query: "rate limits for the batch API", limit: 5 }
const RESULT = [
  { title: "Rate limits", url: "docs.example.com/api/rate-limits", score: 0.92 },
  { title: "Batch processing", url: "docs.example.com/api/batches", score: 0.87 },
]

export default function ToolCallLifecycle() {
  const { t, replay } = usePlayhead(4200)
  const status: ToolCallStatus = t < 1000 ? "pending" : t < 3200 ? "running" : "done"
  return (
    <div className="flex w-full max-w-lg flex-col gap-4 rounded-xl bg-card p-5 pt-12 pr-12">
      <ToolCall
        name="Search docs"
        icon={<SearchIcon />}
        description="rate limits for the batch API"
        status={status}
        duration={status === "done" ? 2.2 : undefined}
        args={ARGS}
        result={status === "done" ? RESULT : undefined}
        actions={[
          { label: "Run again", icon: <RotateCcwIcon />, onClick: replay },
          { label: "Copy result", icon: <CopyIcon /> },
          { label: "Open in docs", icon: <ExternalLinkIcon /> },
        ]}
      />
      <Button variant="secondary" size="sm" className="self-start" onClick={replay}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Replay
      </Button>
    </div>
  )
}
