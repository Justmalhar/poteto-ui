"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { BarChart3Icon, BotIcon, ChevronRightIcon, DatabaseIcon, FlaskConicalIcon, KeyRoundIcon, SettingsIcon } from "lucide-react"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatDuration } from "@/components/ai/tool-call"
import {
  DashboardKpi,
  DashboardKpis,
  DashboardPanel,
  DashboardShell,
  type DashboardNavItem,
  type DashboardRange,
} from "@/components/templates/usage-dashboard-shell"
import { AGENT_NAMES, buildSteps, runsFor, type AgentRun } from "@/components/templates/agent-runs-dashboard-data"
import { RunStatusBadge, RunTraceSheet } from "@/components/templates/agent-runs-dashboard-trace"

const NAV: DashboardNavItem[] = [
  { id: "usage", label: "Usage", icon: BarChart3Icon },
  { id: "runs", label: "Agent runs", icon: BotIcon },
  { id: "evals", label: "Evals", icon: FlaskConicalIcon },
  { id: "knowledge", label: "Knowledge base", icon: DatabaseIcon },
  { id: "keys", label: "API keys", icon: KeyRoundIcon },
  { id: "settings", label: "Settings", icon: SettingsIcon },
]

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
      <SelectTrigger size="sm" aria-label={label} className="min-w-0 flex-1 bg-card @2xl:w-40 @2xl:flex-none">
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
  const [query, setQuery] = React.useState("")
  const [openId, setOpenId] = React.useState<string | null>(null)
  const { overrides, retry } = useRetries()
  const data = React.useMemo(() => runsFor(range), [range])

  const q = query.trim().toLowerCase()
  const runs = data.runs
    .map((r) => overrides[r.id] ?? r)
    .filter((r) => (status === "all" || r.status === status) && (agent === "all" || r.agent === agent) && (!q || r.id.includes(q) || r.agent.includes(q)))
  const openRun = openId ? (overrides[openId] ?? data.runs.find((r) => r.id === openId) ?? null) : null

  return (
    <DashboardShell
      nav={NAV}
      activeNav="runs"
      crumbs={["Acme AI", "Platform", "Agent runs"]}
      title="Agent runs"
      description="Every run across your deployed agents, with traces and tool calls."
      range={range}
      onRangeChange={setRange}
      search={{ value: query, onChange: setQuery, placeholder: "Search run ID or agent" }}
      {...props}
    >
      <DashboardKpis>
        <DashboardKpi label="Runs" value={data.kpis.runs} delta={data.deltas.runs} />
        <DashboardKpi label="Success rate" value={data.kpis.success} format="percent" delta={data.deltas.success} />
        <DashboardKpi label="Median duration" value={data.kpis.median} format="seconds" delta={data.deltas.median} lowerIsBetter />
        <DashboardKpi label="Cost per run" value={data.kpis.costPerRun} format="currency" delta={data.deltas.cost} lowerIsBetter />
      </DashboardKpis>
      <DashboardPanel title="Runs over time" description="Split by final status">
        <ChartContainer config={chartConfig} className="aspect-auto h-56 w-full">
          <BarChart data={data.series} margin={{ left: 0, right: 0, top: 8 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={20} />
            <YAxis tickLine={false} axisLine={false} width={36} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="succeeded" stackId="s" fill="var(--color-succeeded)" radius={[0, 0, 3, 3]} />
            <Bar dataKey="failed" stackId="s" fill="var(--color-failed)" />
            <Bar dataKey="running" stackId="s" fill="var(--color-running)" radius={[3, 3, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </DashboardPanel>
      <DashboardPanel
        title="Runs"
        description={`${runs.length} of ${data.runs.length} sampled runs`}
        action={
          <div className="hidden gap-2 @lg:flex">
            <FilterSelect label="Filter by status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
            <FilterSelect label="Filter by agent" options={AGENT_OPTIONS} value={agent} onChange={setAgent} />
          </div>
        }
      >
        <div className="flex gap-2 @lg:hidden">
          <FilterSelect label="Filter by status" options={STATUS_OPTIONS} value={status} onChange={setStatus} />
          <FilterSelect label="Filter by agent" options={AGENT_OPTIONS} value={agent} onChange={setAgent} />
        </div>
        <Table className="min-w-[680px]">
          <TableHeader>
            <TableRow>
              <TableHead>Status</TableHead>
              <TableHead>Run</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Trigger</TableHead>
              <TableHead className="text-right">Duration</TableHead>
              <TableHead className="text-right">Tokens</TableHead>
              <TableHead>Started</TableHead>
              <TableHead className="w-6">
                <span className="sr-only">Open</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {runs.map((r) => (
              <TableRow
                key={r.id}
                tabIndex={0}
                aria-label={`Open trace for ${r.id}`}
                onClick={() => setOpenId(r.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    setOpenId(r.id)
                  }
                }}
                className="group/row cursor-pointer"
              >
                <TableCell>
                  <RunStatusBadge status={r.status} />
                </TableCell>
                <TableCell className="font-mono text-caption">{r.id}</TableCell>
                <TableCell className="font-medium">{r.agent}</TableCell>
                <TableCell className="text-muted-foreground">{r.trigger}</TableCell>
                <TableCell className="text-right tabular-nums">{r.status === "running" ? "Live" : formatDuration(r.duration)}</TableCell>
                <TableCell className="text-right tabular-nums">{num.format(r.tokens)}</TableCell>
                <TableCell className="text-muted-foreground tabular-nums">{r.started}</TableCell>
                <TableCell>
                  <ChevronRightIcon aria-hidden className="size-4 text-ink-3 transition-colors group-hover/row:text-foreground" />
                </TableCell>
              </TableRow>
            ))}
            {runs.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-6 text-center text-muted-foreground">
                  No runs match these filters
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </DashboardPanel>
      <RunTraceSheet run={openRun} onOpenChange={(open) => !open && setOpenId(null)} onRetry={(id) => openRun?.id === id && retry(openRun)} />
    </DashboardShell>
  )
}

export { AgentRunsDashboard }
export type { AgentRunsDashboardProps }
