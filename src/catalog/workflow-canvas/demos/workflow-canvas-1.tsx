"use client"

import * as React from "react"
import { WorkflowCanvas } from "@/components/templates/workflow-canvas"
import { LEAD_GRAPH, LEAD_RUN } from "@/catalog/workflow-canvas/sample"

export default function WorkflowCanvasRun() {
  const [graph, setGraph] = React.useState(LEAD_GRAPH)
  const [run, setRun] = React.useState<typeof LEAD_RUN | undefined>(LEAD_RUN)
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <WorkflowCanvas
        title="Answer demo requests"
        graph={graph}
        onGraphChange={setGraph}
        run={run}
        onRun={() => setRun(LEAD_RUN)}
        onRunClose={() => setRun(undefined)}
        defaultSelectedId="write"
      />
    </div>
  )
}
