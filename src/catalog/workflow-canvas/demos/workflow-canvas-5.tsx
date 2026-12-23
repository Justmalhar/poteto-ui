"use client"

import * as React from "react"
import { WorkflowCanvas, type WorkflowRun } from "@/components/templates/workflow-canvas"
import { LEAD_GRAPH, LEAD_RUN } from "@/catalog/workflow-canvas/sample"

const FAILED: WorkflowRun = {
  ...LEAD_RUN,
  name: "Run 1,279",
  status: "failed",
  seconds: 131,
  steps: {
    ...LEAD_RUN.steps,
    send: { status: "failed", seconds: 38, attempt: 3, attempts: 3, error: "The mail server answered 421, too many connections, three times in 38 seconds. Nothing was sent to Priya Nair." },
  },
}
const RETRYING: WorkflowRun = { ...FAILED, status: "running", steps: { ...FAILED.steps, send: { status: "running", attempt: 4, attempts: 6 } } }
const SENT: WorkflowRun = { ...FAILED, status: "done", seconds: 133, steps: { ...FAILED.steps, send: { ...LEAD_RUN.steps.send, status: "done", attempt: 4, attempts: 6 } } }

export default function WorkflowCanvasFailed() {
  const [run, setRun] = React.useState(FAILED)

  React.useEffect(() => {
    if (run !== RETRYING) return
    const timer = setTimeout(() => setRun(SENT), 2000)
    return () => clearTimeout(timer)
  }, [run])

  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <WorkflowCanvas title="Answer demo requests" graph={LEAD_GRAPH} run={run} onRetry={() => setRun(RETRYING)} defaultSelectedId="send" />
    </div>
  )
}
