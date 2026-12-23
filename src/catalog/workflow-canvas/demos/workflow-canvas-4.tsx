"use client"

import * as React from "react"
import { WorkflowCanvas, type WorkflowRun } from "@/components/templates/workflow-canvas"
import { LEAD_GRAPH, LEAD_RUN } from "@/catalog/workflow-canvas/sample"

export default function WorkflowCanvasList() {
  const [graph, setGraph] = React.useState(LEAD_GRAPH)
  const [run, setRun] = React.useState<WorkflowRun>()
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-stage shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <WorkflowCanvas title="Answer demo requests" graph={graph} onGraphChange={setGraph} run={run} onRun={() => setRun(LEAD_RUN)} onRunClose={() => setRun(undefined)} />
      </div>
    </div>
  )
}
