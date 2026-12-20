"use client"

import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleAgents, sampleSections, sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"

export default function DashboardSidebarFull() {
  return (
    <div className="flex h-[720px] w-fit overflow-hidden rounded-lg bg-card">
      <DashboardSidebar
        workspaces={sampleWorkspaces}
        sections={sampleSections}
        defaultActive="runs"
        agents={sampleAgents}
        usage={sampleUsage}
        user={sampleUser}
      />
    </div>
  )
}
