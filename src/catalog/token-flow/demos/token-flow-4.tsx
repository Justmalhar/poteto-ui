"use client"

import * as React from "react"
import { TokenFlow } from "@/components/dashboard/token-flow"
import { WEEK } from "@/components/dashboard/token-flow-data"
import type { DashboardPanelState } from "@/components/dashboard/dashboard-panel"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

export default function TokenFlowStates() {
  const [kind, setKind] = React.useState("failed")
  const states: Record<string, DashboardPanelState> = {
    loading: "loading",
    empty: { type: "empty", title: "No usage this week", description: "Flows appear after an agent makes its first request." },
    failed: { type: "failed", title: "Usage did not load", reason: "The billing service timed out after 30 seconds.", onRetry: () => setKind("ready") },
    ready: "ready",
  }
  return (
    <div className="flex w-full max-w-[860px] flex-col items-center gap-4">
      <ToggleGroup aria-label="State" className="[--card:var(--background)]" value={[kind]} onValueChange={(next) => next[0] && setKind(next[0])}>
        <ToggleGroupItem value="loading">Loading</ToggleGroupItem>
        <ToggleGroupItem value="empty">Empty</ToggleGroupItem>
        <ToggleGroupItem value="failed">Failed</ToggleGroupItem>
        <ToggleGroupItem value="ready">Ready</ToggleGroupItem>
      </ToggleGroup>
      <TokenFlow className="w-full" title="Where the money went" description="Dec 7 to Dec 13, all agents" data={WEEK} state={states[kind]} />
    </div>
  )
}
