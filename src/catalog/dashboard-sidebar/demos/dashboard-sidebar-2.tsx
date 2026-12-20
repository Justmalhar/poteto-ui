"use client"

import * as React from "react"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleAgents, sampleSections, sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"

export default function DashboardSidebarRail() {
  const [collapsed, setCollapsed] = React.useState(true)
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex h-[720px] w-fit overflow-hidden rounded-lg bg-card">
        <DashboardSidebar
          workspaces={sampleWorkspaces}
          sections={sampleSections}
          defaultActive="overview"
          agents={sampleAgents}
          usage={sampleUsage}
          user={sampleUser}
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
        />
      </div>
      <p className="text-caption text-muted-foreground">{collapsed ? "Rail" : "Expanded"}, toggle with Cmd+B or Ctrl+B</p>
    </div>
  )
}
