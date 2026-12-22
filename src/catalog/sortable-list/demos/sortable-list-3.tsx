"use client"

import * as React from "react"
import { SortableList } from "@/components/ui/sortable-list"

const STEPS = [
  "Read the brief", "Collect the last four reports", "List open questions", "Ask Ines about the Porto numbers", "Pull usage by region", "Check the outliers",
  "Draft the summary", "Make the two charts", "Compare with last quarter", "Write the risks", "Shorten to one page", "Check every source", "Send to Tomas for review", "Publish to the team space",
].map((label, i) => ({ id: `s${i}`, label }))

export default function SortableListLong() {
  const [steps, setSteps] = React.useState(STEPS)
  return (
    <div className="flex w-full max-w-[300px] flex-col rounded-lg bg-card p-2 shadow-ring">
      <p className="px-2 pt-1 pb-2 text-title font-medium">Plan, 14 steps</p>
      <div className="max-h-64 overflow-y-auto overscroll-contain rounded-sm">
        <SortableList aria-label="Plan" items={steps} onReorder={setSteps} className="p-0.5">
          {(step, { index }) => (
            <span className="flex items-center gap-2 pe-2 text-ui">
              <span className="w-4 shrink-0 text-end text-caption text-muted-foreground tabular-nums">{index + 1}</span>
              <span className="truncate font-medium">{step.label}</span>
            </span>
          )}
        </SortableList>
      </div>
    </div>
  )
}
