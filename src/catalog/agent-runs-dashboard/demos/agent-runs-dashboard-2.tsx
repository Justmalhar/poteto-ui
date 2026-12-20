"use client"

import { AgentRunsDashboard } from "@/components/dashboard/agent-runs-dashboard"

export default function AgentRunsDashboardFailures() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <AgentRunsDashboard defaultRange="7d" defaultStatus="failed" />
      </div>
    </div>
  )
}
