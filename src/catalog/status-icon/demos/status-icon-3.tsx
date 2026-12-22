"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { StatusIcon, STATUS_LABELS, type Status } from "@/components/ui/status-icon"

const SCRIPT: { status: Status; progress?: number; wait: number }[] = [
  { status: "queued", wait: 1000 },
  { status: "running", wait: 1800 },
  { status: "waiting", wait: 1800 },
  { status: "running", progress: 12, wait: 700 },
  { status: "running", progress: 48, wait: 700 },
  { status: "running", progress: 91, wait: 700 },
  { status: "done", wait: 0 },
]

export default function StatusIconLive() {
  const [at, setAt] = React.useState(0)
  const { status, progress, wait } = SCRIPT[at]
  React.useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setAt((i) => i + 1), wait)
    return () => clearTimeout(timer)
  }, [at, wait])

  return (
    <div className="flex w-full max-w-[340px] items-center gap-3 rounded-lg bg-card py-3 pr-3 pl-4 shadow-ring">
      <StatusIcon aria-hidden status={status} progress={progress} className="size-5" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-label font-medium">Refund audit</p>
        <p role="status" className="text-caption text-muted-foreground">{STATUS_LABELS[status]}</p>
      </div>
      <Button size="sm" variant="secondary" disabled={wait > 0} onClick={() => setAt(0)}>
        Run again
      </Button>
    </div>
  )
}
