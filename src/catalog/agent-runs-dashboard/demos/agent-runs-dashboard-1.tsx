"use client"

import { AgentRunsDashboard } from "@/components/dashboard/agent-runs-dashboard"

export default function AgentRunsDashboardDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AgentRunsDashboard />
    </div>
  )
}
