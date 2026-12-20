"use client"

import * as React from "react"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader } from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleAgents, sampleSections, sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"

export default function DashboardSidebarPhone() {
  const [active, setActive] = React.useState("agents")
  const label = sampleSections.flatMap((s) => s.items).find((i) => i.id === active)?.label ?? ""
  return (
    <div className="h-[760px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <DashboardShell
          sidebar={
            <DashboardSidebar
              workspaces={sampleWorkspaces}
              sections={sampleSections}
              active={active}
              onActiveChange={setActive}
              agents={sampleAgents}
              usage={sampleUsage}
              user={sampleUser}
            />
          }
        >
          <DashboardShellHeader crumbs={["Acme AI", label]} />
          <DashboardShellContent>
            <DashboardPageHeader title={label} description="Open the menu, pick a section and the sheet closes." />
            <DashboardPanel title="Nothing here yet" description="This frame is 375 wide, so the sidebar lives in a sheet" />
          </DashboardShellContent>
        </DashboardShell>
      </div>
    </div>
  )
}
