"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { AgentLane, LaneBlock } from "@/components/dashboard/agent-lanes"
import { AgentTree } from "@/components/dashboard/agent-tree"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { TraceWaterfall } from "@/components/dashboard/trace-waterfall"
import { runDetail } from "@/components/dashboard/mission-control-data"

const STATUS: Record<LaneBlock["status"], { label: string; variant: "ok" | "wash" | "destructive" | "warn" }> = {
  done: { label: "Done", variant: "ok" },
  running: { label: "Running", variant: "wash" },
  failed: { label: "Failed", variant: "destructive" },
  waiting: { label: "Needs review", variant: "warn" },
}

type MissionControlRunSheetProps = {
  /** The lane block id of the open run, or null when closed. */
  runId: string | null
  lanes: AgentLane[]
  now: number
  onOpenChange: (open: boolean) => void
  onApprove: (id: string) => void
}

function MissionControlRunSheet({ runId, lanes, now, onOpenChange, onApprove }: MissionControlRunSheetProps) {
  const root = useDashboardRoot()
  // Keep the last run on screen while the sheet animates closed.
  const [shownId, setShownId] = React.useState(runId)
  if (runId && runId !== shownId) setShownId(runId)
  const id = runId ?? shownId
  const lane = lanes.find((l) => l.blocks.some((b) => b.id === id))
  const block = lane?.blocks.find((b) => b.id === id)
  const r = lane && block ? { lane, block } : null
  const detail = r && runDetail(r.block, r.lane, now)

  return (
    <Sheet open={runId !== null} onOpenChange={onOpenChange}>
      <SheetContent container={root} side="right" className="gap-0 data-[side=right]:@sm/shell:max-w-xl">
        {r && detail && (
          <>
            <SheetHeader className="gap-2 p-5 pr-14 pb-4">
              <div className="flex min-w-0 items-center gap-2">
                <SheetTitle className="truncate">{r.block.label}</SheetTitle>
                <Badge variant={STATUS[r.block.status].variant}>{STATUS[r.block.status].label}</Badge>
              </div>
              <SheetDescription>
                {r.lane.agent} on {r.lane.model}, run {r.block.id}
              </SheetDescription>
            </SheetHeader>
            <div className="flex flex-col gap-4 px-3 pb-3">
              {detail.kind === "trace" ? (
                <TraceWaterfall key={r.block.id + r.block.status} root={detail.root} className="shadow-ring" />
              ) : (
                <AgentTree key={r.block.id} root={detail.root} title="Sub-agents" onApprove={onApprove} className="shadow-ring" />
              )}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

export { MissionControlRunSheet }
