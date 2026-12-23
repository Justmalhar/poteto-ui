"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import type { EdgeState } from "@/components/templates/workflow-canvas-run"

const TONE: Record<EdgeState, string> = {
  idle: "text-ink-36",
  skipped: "text-rule",
  taken: "text-foreground",
  live: "text-foreground",
}

/** An edge. The line stays 1.5 pixels wide at every zoom. */
const WorkflowEdgeLine = React.memo(function WorkflowEdgeLine({ id, d, state, selected, side = 0, end }: { id?: string; d: string; state: EdgeState; selected?: boolean; /** 1 or -1 when it enters a loop from that side, 0 from above. */ side?: number; end: string }) {
  const [x, y] = end.split(",")
  const line = "fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round]"
  return (
    <g data-edge={id} data-state={state} className={cn(TONE[state], selected && "text-pick", "[stroke-width:calc(1.5px/var(--zoom))]")}>
      {id && <path d={d} className="cursor-pointer [pointer-events:stroke] fill-none stroke-transparent [stroke-width:calc(16px/var(--zoom))]" />}
      {/* The run comes down the edge once, over the resting line. */}
      {state === "live" && <path d={d} className={cn(line, "text-ink-36")} />}
      <path
        d={d}
        pathLength={state === "live" ? 1 : undefined}
        className={cn(
          line,
          state === "skipped" && "[stroke-dasharray:calc(3px/var(--zoom))_calc(4px/var(--zoom))]",
          state === "live" && "[stroke-dasharray:1] [stroke-dashoffset:0] transition-[stroke-dashoffset] duration-[820ms] ease-fold starting:[stroke-dashoffset:1] motion-reduce:transition-none"
        )}
      />
      <g transform={`translate(${x} ${y}) rotate(${side * 90})`}>
        <path d="M-4 -5.5 0 -1.5 4 -5.5" className={cn(line, "[scale:min(1.7,calc(1/var(--zoom)))] in-data-[detail=far]:hidden")} />
      </g>
    </g>
  )
})

export { WorkflowEdgeLine }
