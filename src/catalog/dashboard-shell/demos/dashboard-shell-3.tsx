"use client"

import * as React from "react"
import { BellIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import {
  DashboardPageHeader,
  DashboardShell,
  DashboardShellContent,
  DashboardShellHeader,
} from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { sampleAgents, sampleSections, sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"
import { sampleRuns } from "@/components/dashboard/dashboard-shell-data"

export default function DashboardShellRail() {
  const [active, setActive] = React.useState("runs")
  const [range, setRange] = React.useState("7d")
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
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
            defaultCollapsed
          />
        }
      >
        <DashboardShellHeader
          crumbs={["Acme AI", "Monitor", "Agent runs"]}
          actions={
            <Button variant="ghost" size="icon-sm" aria-label="Notifications" className="text-ink-3 hover:text-foreground">
              <BellIcon aria-hidden />
            </Button>
          }
        />
        <DashboardShellContent>
          <DashboardPageHeader
            title="Agent runs"
            description="Press Cmd+B or Ctrl+B over the rail to expand it again."
            toolbar={
              <>
                <InputGroup className="h-8 w-auto min-w-40 flex-1 bg-card @2xl:w-48 @2xl:flex-none">
                  <InputGroupAddon>
                    <SearchIcon aria-hidden />
                  </InputGroupAddon>
                  <InputGroupInput placeholder="Search runs" aria-label="Search runs" />
                </InputGroup>
                <ToggleGroup aria-label="Date range" value={[range]} onValueChange={(v) => v[0] && setRange(v[0])} className="bg-card shadow-ring">
                  {["24h", "7d", "30d"].map((r) => (
                    <ToggleGroupItem key={r} value={r} size="sm">
                      {r}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </>
            }
          />
          <DemoBody />
        </DashboardShellContent>
      </DashboardShell>
    </div>
  )
}

function DemoBody() {
  return (
    <>
      <StatGrid className="grid-cols-2">
        <StatCard label="Runs today" value={1284} delta={0.124} deltaLabel="vs last week" />
        <StatCard label="Success rate" value={0.978} format="percent" delta={0.006} deltaLabel="vs last week" />
        <StatCard label="Median latency" value={1900} format="duration" delta={-0.081} lowerIsBetter deltaLabel="vs last week" />
        <StatCard label="Spend" value={342.18} format="currency" delta={0.042} lowerIsBetter deltaLabel="vs last week" />
      </StatGrid>
      <DashboardPanel title="Recent runs" description="The latest work from your pinned agents">
        <ul className="flex flex-col">
          {sampleRuns.map((r) => (
            <li key={r.id} className="flex items-center gap-3 py-2.5 shadow-[inset_0_-1px_0_var(--border)] last:shadow-none">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-ui font-medium">{r.agent}</span>
                <span className="block truncate text-caption text-muted-foreground">{r.detail}</span>
              </span>
              <span className="shrink-0 text-caption text-muted-foreground">{r.when}</span>
            </li>
          ))}
        </ul>
      </DashboardPanel>
    </>
  )
}
