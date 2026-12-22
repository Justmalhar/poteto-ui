"use client"

import * as React from "react"
import { Bar, BarChart, BarStack, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChevronRightIcon } from "lucide-react"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStackSegment,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { formatDuration } from "@/components/ai/tool-call"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader } from "@/components/dashboard/dashboard-shell"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import type { DashboardRange } from "@/components/dashboard/usage-dashboard-data"
import { PlatformSidebar, RangeToggle } from "@/components/dashboard/usage-dashboard-nav"
import { AGENT_NAMES, buildSteps, runsFor, type AgentRun } from "@/components/dashboard/agent-runs-dashboard-data"
import { RunStatusBadge, RunTraceSheet } from "@/components/dashboard/agent-runs-dashboard-trace"

const chartConfig = {
  succeeded: { label: "Succeeded", color: "var(--pt-ok)" },
  failed: { label: "Failed", color: "var(--destructive)" },
  running: { label: "Running", color: "var(--chart-1)" },
} satisfies ChartConfig

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "succeeded", label: "Succeeded" },
  { value: "failed", label: "Failed" },
  { value: "running", label: "Running" },
]
const AGENT_OPTIONS = [{ value: "all", label: "All agents" }, ...AGENT_NAMES.map((a) => ({ value: a, label: a }))]
const num = new Intl.NumberFormat("en-US")

function FilterSelect({ label, options, value, onChange }: { label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <Select items={options} value={value} onValueChange={(v) => v && onChange(v as string)}>
      <SelectTrigger size="sm" aria-label={label} className="w-36 bg-card">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function runColumns(open: (id: string) => void): DataTableColumn<AgentRun>[] {
  return [
    { id: "status", header: "Status", value: (r) => r.status, cell: (r) => <RunStatusBadge status={r.status} />, sortable: true, width: 120 },
    {
      id: "run",
      header: "Run",
      value: (r) => r.id,
      hideable: false,
      cell: (r) => (
        <button
          type="button"
          onClick={() => open(r.id)}
          aria-label={`Open trace for ${r.id}`}
          className="group/run focus-ring -mx-1.5 inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-mono text-caption outline-none transition-colors duration-[160ms] hover:bg-wash motion-reduce:transition-none"
        >
          {r.id}
          <ChevronRightIcon aria-hidden className="size-3.5 text-ink-3 transition-colors group-hover/run:text-foreground" />
        </button>
      ),
    },
    { id: "agent", header: "Agent", value: (r) => r.agent, cell: (r) => <span className="font-medium">{r.agent}</span>, sortable: true },
    { id: "trigger", header: "Trigger", value: (r) => r.trigger, cell: (r) => <span className="text-muted-foreground">{r.trigger}</span> },
    {
      id: "duration",
      header: "Duration",
      align: "right",
      sortable: true,
      value: (r) => (r.status === "running" ? Number.MAX_SAFE_INTEGER : r.duration),
      cell: (r) => (r.status === "running" ? "Live" : formatDuration(r.duration)),
    },
    { id: "tokens", header: "Tokens", align: "right", sortable: true, value: (r) => r.tokens, cell: (r) => num.format(r.tokens) },
    { id: "started", header: "Started", value: (r) => r.started, cell: (r) => <span className="text-muted-foreground tabular-nums">{r.started}</span> },
  ]
}

function useRetries() {
  const [overrides, setOverrides] = React.useState<Record<string, AgentRun>>({})
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const retry = (run: AgentRun) => {
    setOverrides((o) => ({
      ...o,
      [run.id]: { ...run, status: "running", error: undefined, steps: buildSteps(run.agent, run.duration, false, true) },
    }))
    timers.current.push(
      setTimeout(() => {
        setOverrides((o) => ({
          ...o,
          [run.id]: { ...run, status: "succeeded", error: undefined, steps: buildSteps(run.agent, run.duration, false, false) },
        }))
      }, 2600)
    )
  }
  return { overrides, retry }
}

type AgentRunsDashboardProps = React.ComponentProps<"div"> & {
  defaultRange?: DashboardRange
  defaultStatus?: "all" | "succeeded" | "failed" | "running"
}

function AgentRunsDashboard({ defaultRange = "24h", defaultStatus = "all", ...props }: AgentRunsDashboardProps) {
  const [range, setRange] = React.useState<DashboardRange>(defaultRange)
  const [status, setStatus] = React.useState<string>(defaultStatus)
  const [agent, setAgent] = React.useState("all")
  const [nav, setNav] = React.useState("runs")
  const [openId, setOpenId] = React.useState<string | null>(null)
  const { overrides, retry } = useRetries()
  const data = React.useMemo(() => runsFor(range), [range])

  const runs = data.runs.map((r) => overrides[r.id] ?? r).filter((r) => (status === "all" || r.status === status) && (agent === "all" || r.agent === agent))
  const columns = runColumns(setOpenId)
  const openRun = openId ? (overrides[openId] ?? data.runs.find((r) => r.id === openId) ?? null) : null

  return (
    <DashboardShell sidebar={<PlatformSidebar active={nav} onActiveChange={setNav} />} {...props}>
      <DashboardShellHeader crumbs={["Acme AI", "Platform", "Agent runs"]} />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Agent runs"
          description="Every run across your deployed agents, with traces and tool calls."
          toolbar={<RangeToggle value={range} onValueChange={setRange} />}
        />
        <StatGrid className="grid-cols-2">
          <StatCard label="Runs" value={data.kpis.runs} delta={data.deltas.runs} />
          <StatCard label="Success rate" value={data.kpis.success} format="percent" delta={data.deltas.success} />
          <StatCard label="Median duration" value={data.kpis.median} format="seconds" delta={data.deltas.median} lowerIsBetter />
          <StatCard label="Cost per run" value={data.kpis.costPerRun} format="currency" delta={data.deltas.cost} lowerIsBetter />
        </StatGrid>
        <DashboardPanel title="Runs over time" description="Split by final status">
          <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full">
            <BarChart data={data.series} margin={{ left: 0, right: 0, top: 8 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={20} />
              <YAxis tickLine={false} axisLine={false} width={36} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />
              <BarStack radius={[3, 3, 0, 0]}>
                <Bar dataKey="succeeded" shape={ChartStackSegment} fill="var(--color-succeeded)" />
                <Bar dataKey="failed" shape={ChartStackSegment} fill="var(--color-failed)" />
                <Bar dataKey="running" shape={ChartStackSegment} fill="var(--color-running)" />
              </BarStack>
            </BarChart>
          </ChartContainer>
        </DashboardPanel>
        <DashboardPanel title="Runs" description={`${runs.length} of ${data.runs.length} sampled runs`}>
          <DataTable
            label="Agent runs"
            columns={columns}
            data={runs}
            getRowId={(r) => r.id}
            onRowClick={(r) => setOpenId(r.id)}
            searchPlaceholder="Search run ID or agent"
            minWidth={680}
            empty={{ title: "No runs match these filters", description: "Clear a filter or widen the date range." }}
            toolbar={
              <>
                <FilterSelect label="Filter by status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
                <FilterSelect label="Filter by agent" options={AGENT_OPTIONS} value={agent} onChange={setAgent} />
              </>
            }
          />
        </DashboardPanel>
      </DashboardShellContent>
      <RunTraceSheet run={openRun} onOpenChange={(open) => !open && setOpenId(null)} onRetry={(id) => openRun?.id === id && retry(openRun)} />
    </DashboardShell>
  )
}

export { AgentRunsDashboard }
export type { AgentRunsDashboardProps }
