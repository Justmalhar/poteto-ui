"use client"

import * as React from "react"
import { ActivityFeed } from "@/components/dashboard/activity-feed"
import { AgentInbox, type InboxItem } from "@/components/dashboard/agent-inbox"
import { AgentLanes, type AgentLane } from "@/components/dashboard/agent-lanes"
import { AwaySummary, type AwayItem } from "@/components/dashboard/away-summary"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader, type DashboardShellProps } from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar, type DashboardPinnedAgent } from "@/components/dashboard/dashboard-sidebar"
import { RunningNow, type BackgroundTask } from "@/components/dashboard/running-now"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { MC_USAGE, MC_USER, MC_WORKSPACES, MISSION_CONTROL, mcSections, type MissionControlData } from "@/components/dashboard/mission-control-data"
import { MissionControlRunSheet } from "@/components/dashboard/mission-control-run-sheet"

// An approved task goes back to work rather than straight to Done, so the inbox, the lanes and Running now agree.
const APPROVED_SUMMARY = "Approved. The agent is finishing the task."

/** Lane blocks follow their inbox items, so an approval or a cancel shows up on the timeline too. */
function liveLanes(lanes: AgentLane[], inbox: InboxItem[], now: number): AgentLane[] {
  const byId = new Map(inbox.map((i) => [i.id, i]))
  return lanes.map((lane) => ({
    ...lane,
    blocks: lane.blocks.map((b) => {
      const item = byId.get(b.id)
      if (!item) return b
      if (b.status === "waiting" && item.status === "running") return { ...b, status: "running" as const, detail: undefined }
      if (b.status === "waiting" && item.status === "done") return { ...b, status: "done" as const, end: now }
      if (b.status === "running" && item.status === "failed") return { ...b, status: "failed" as const, end: now, detail: item.summary }
      if ((b.status === "failed" || b.status === "done") && item.status === "running") return { ...b, status: "running" as const, start: now, end: undefined, detail: undefined }
      return b
    }),
  }))
}

type MissionControlProps = Omit<DashboardShellProps, "sidebar" | "variant" | "children"> & {
  /** Agents, runs, inbox and activity. Every block on the page reads from this one object. */
  data?: MissionControlData
  defaultActive?: string
}

function MissionControl({ data = MISSION_CONTROL, defaultActive = "mission", ...props }: MissionControlProps) {
  const [active, setActive] = React.useState(defaultActive)
  const [inbox, setInbox] = React.useState(data.inbox)
  const [paused, setPaused] = React.useState<ReadonlySet<string>>(() => new Set())
  const [runId, setRunId] = React.useState<string | null>(null)
  const { now } = data

  const lanes = liveLanes(data.lanes, inbox, now)
  const blocks = lanes.flatMap((l) => l.blocks.map((b) => ({ block: b, lane: l })))
  const review = inbox.filter((i) => i.status === "review")
  const failed = inbox.filter((i) => i.status === "failed")
  const activeAgents = lanes.filter((l) => l.blocks.some((b) => b.status === "running")).length
  const spend = data.spendBefore + blocks.reduce((n, { block }) => n + (block.cost ?? 0), 0)
  const runIds = new Set(blocks.map(({ block }) => block.id))

  const tasks: BackgroundTask[] = blocks
    .filter(({ block }) => block.status === "running")
    .map(({ block, lane }) => ({
      id: block.id,
      title: block.label,
      agent: lane.agent,
      status: paused.has(block.id) ? "paused" : "running",
      elapsed: (now - block.start) * 60,
    }))

  const runningIn = (laneId: string) => lanes.find((l) => l.id === laneId)?.blocks.filter((b) => b.status === "running") ?? []
  const pinned: DashboardPinnedAgent[] = lanes.map((l) => {
    const running = runningIn(l.id)
    return {
      id: l.id,
      name: l.agent,
      status: l.blocks.some((b) => b.status === "waiting") ? "waiting" : running.length ? "running" : l.blocks.at(-1)?.status === "failed" ? "error" : "idle",
      // An agent with nothing running has nothing to pause, so its switch keeps its own state.
      paused: running.length ? running.every((b) => paused.has(b.id)) : undefined,
    }
  })

  const awayItems: AwayItem[] = [
    ...review.map((i) => ({ id: i.id, group: "needs" as const, title: i.title, meta: `${i.agent}, ${i.time} ago` })),
    ...failed.map((i) => ({ id: i.id, group: "failed" as const, title: i.title, meta: i.summary })),
    ...(data.away?.done ?? []),
  ]

  const onItemsChange = (next: InboxItem[]) =>
    setInbox(next.map((i, n) => (inbox[n]?.status === "review" && i.status === "running" ? { ...i, summary: APPROVED_SUMMARY } : i)))
  const update = (id: string, patch: Partial<InboxItem>) => setInbox((items) => items.map((i) => (i.id === id ? { ...i, ...patch, time: "now" } : i)))
  const togglePaused = (id: string, on: boolean) =>
    setPaused((s) => {
      const next = new Set(s)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  const openRun = (id: string) => runIds.has(id) && setRunId(id)

  return (
    <DashboardShell
      variant="inset"
      sidebar={
        <DashboardSidebar
          workspaces={MC_WORKSPACES}
          sections={mcSections({ review: review.length, runs: data.runsToday })}
          active={active}
          onActiveChange={setActive}
          agents={pinned}
          onAgentPausedChange={(id, on) => runningIn(id).forEach((b) => togglePaused(b.id, on))}
          usage={MC_USAGE}
          user={MC_USER}
        />
      }
      {...props}
    >
      <DashboardShellHeader
        crumbs={["Acme AI", "Operate", "Mission control"]}
        actions={
          <RunningNow
            tasks={tasks}
            onPause={(id) => togglePaused(id, true)}
            onResume={(id) => togglePaused(id, false)}
            onCancel={(id) => update(id, { status: "failed", summary: "Cancelled by the operator" })}
          />
        }
      />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Mission control"
          description="Every agent in the fleet, what it is doing and what it needs from you."
        />
        {data.away && (
          <AwaySummary items={awayItems} away={data.away.away} since={data.away.since} stroke onAction={(item) => (item.group === "failed" ? update(item.id, { status: "running", outcome: undefined }) : openRun(item.id))} />
        )}
        <StatGrid>
          <StatCard
            label="Active agents"
            value={activeAgents}
            className="shadow-ring"
            action={<span className="text-caption text-muted-foreground tabular-nums">of {lanes.length}</span>}
          />
          <StatCard label="Runs today" value={data.runsToday} delta={data.runsDelta} deltaLabel="vs yesterday" className="shadow-ring" />
          <StatCard
            label="Needs review"
            value={review.length}
            className="shadow-ring"
            action={failed.length > 0 && <span className="text-caption text-destructive tabular-nums">{failed.length} failed</span>}
          />
          <StatCard label="Spend today" value={spend} format="currency" delta={data.spendDelta} lowerIsBetter deltaLabel="vs yesterday" className="shadow-ring" />
        </StatGrid>
        <AgentLanes lanes={lanes} now={now} onBlockSelect={(block) => setRunId(block.id)} />
        <div className="@container/row">
          <div className="grid items-start gap-4 @2xl/row:grid-cols-2">
            <DashboardPanel title="Inbox" description={review.length ? `${review.length} waiting on you` : "Nothing waiting on you"}>
              <AgentInbox items={inbox} approvedStatus="running" onItemsChange={onItemsChange} onAction={(item, action) => action === "open" && openRun(item.id)} />
            </DashboardPanel>
            <ActivityFeed events={data.activity} pageSize={5} />
          </div>
        </div>
        <MissionControlRunSheet
          runId={runId}
          lanes={lanes}
          now={now}
          onOpenChange={(open) => !open && setRunId(null)}
          onApprove={(id) => update(id, { status: "running", outcome: undefined, summary: APPROVED_SUMMARY })}
        />
      </DashboardShellContent>
    </DashboardShell>
  )
}

export { MissionControl }
export type { MissionControlProps }
