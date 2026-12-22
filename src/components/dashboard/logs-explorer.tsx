"use client"

import * as React from "react"
import { CircleAlertIcon, ServerIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader, type DashboardShellProps } from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"
import { countBy } from "@/components/dashboard/filter-bar"
import { FilterBarFacet } from "@/components/dashboard/filter-bar-facet"
import { LogStream, formatLatency, useLiveTail } from "@/components/dashboard/log-stream"
import { LOG_MODELS, LOG_SEED, makeLogEntry, minuteLabel, type SampleLogEntry } from "@/components/dashboard/log-stream-data"
import { LOGS_SECTIONS, matchesQuery, parseQuery, type LogLevelFilter } from "@/components/dashboard/logs-explorer-data"
import { LogsExplorerHistogram, type LogRange } from "@/components/dashboard/logs-explorer-histogram"
import { LogsExplorerQuery } from "@/components/dashboard/logs-explorer-query"
import { LogsExplorerSheet } from "@/components/dashboard/logs-explorer-sheet"

const LEVELS: { value: LogLevelFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "info", label: "Info" },
  { value: "warn", label: "Warn" },
  { value: "error", label: "Error" },
]
const STATUSES = ["200", "429", "500"]
const num = new Intl.NumberFormat("en-US")
const pct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const WINDOW = 60

function p95(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b)
  return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))]
}

type LogsExplorerProps = Omit<DashboardShellProps, "sidebar" | "children"> & {
  /** Seeded requests, newest first. The live tail carries on from `makeLogEntry(entries.length)`. */
  entries?: SampleLogEntry[]
  defaultLive?: boolean
  /** Filter chips on first render, written as text such as "model:large status:429". */
  defaultQuery?: string
  defaultLevel?: LogLevelFilter
  /** Minute buckets, counted from 14:00 UTC, selected on the chart at first. */
  defaultRange?: LogRange | null
  /** Request whose detail sheet is open on first render. */
  defaultSelectedId?: string | null
}

function LogsExplorer({
  entries: seed = LOG_SEED,
  defaultLive = true,
  defaultQuery = "",
  defaultLevel = "all",
  defaultRange = null,
  defaultSelectedId = null,
  ...props
}: LogsExplorerProps) {
  const [nav, setNav] = React.useState("logs")
  const [live, setLive] = React.useState(defaultLive)
  const [tokens, setTokens] = React.useState(() => parseQuery(defaultQuery))
  const [level, setLevel] = React.useState<LogLevelFilter>(defaultLevel)
  const [statuses, setStatuses] = React.useState<string[]>([])
  const [models, setModels] = React.useState<string[]>([])
  const [range, setRange] = React.useState<LogRange | null>(defaultRange)
  const [selectedId, setSelectedId] = React.useState<string | null>(defaultSelectedId)
  const entries = useLiveTail(seed, makeLogEntry, { live })

  const lastBucket = entries[0]?.bucket ?? 0
  const span: LogRange = [Math.max(entries.at(-1)?.bucket ?? 0, lastBucket - WINDOW + 1), lastBucket]
  const matching = entries.filter(
    (e) =>
      (level === "all" || e.level === level) &&
      (!statuses.length || statuses.includes(String(e.status))) &&
      (!models.length || models.includes(e.model)) &&
      matchesQuery(e, tokens),
  )
  const inRange = range ? matching.filter((e) => e.bucket >= range[0] && e.bucket <= range[1]) : matching
  const errors = inRange.filter((e) => e.status !== 200).length
  const ok = inRange.filter((e) => e.status === 200)
  const statusCounts = countBy(entries, (e) => String(e.status))
  const modelCounts = countBy(entries, (e) => e.model)
  const selected = entries.find((e) => e.id === selectedId) ?? null

  const stats: [string, string, boolean?][] = [
    ["Requests", num.format(inRange.length)],
    ["Error rate", pct.format(inRange.length ? errors / inRange.length : 0), inRange.length > 0 && errors / inRange.length > 0.05],
    ["p95 latency", ok.length ? formatLatency(p95(ok.map((e) => e.latency))) : "None"],
    ["Spend", usd.format(inRange.reduce((n, e) => n + e.cost, 0))],
  ]

  return (
    <DashboardShell
      sidebar={
        <DashboardSidebar workspaces={sampleWorkspaces} sections={LOGS_SECTIONS} active={nav} onActiveChange={setNav} usage={sampleUsage} user={sampleUser} />
      }
      {...props}
    >
      <DashboardShellHeader crumbs={["Acme AI", "Monitor", "Logs"]} />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Logs"
          description="Every request to the API as it lands. Drag across the chart to zoom into a window."
          toolbar={
            <div className="flex flex-wrap items-center gap-2 @4xl/shell:flex-nowrap [&_[data-slot=popover-trigger]:not([data-variant=secondary])]:bg-card">
              <ToggleGroup aria-label="Level" value={[level]} onValueChange={(v) => v[0] && setLevel(v[0] as LogLevelFilter)} className="bg-card shadow-ring">
                {LEVELS.map((l) => (
                  <ToggleGroupItem key={l.value} value={l.value} size="sm">
                    {l.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <FilterBarFacet
                facet={{ id: "status", label: "Status", icon: CircleAlertIcon, options: STATUSES.map((s) => ({ value: s, label: s, count: statusCounts[s] ?? 0 })) }}
                selected={statuses}
                onSelectedChange={setStatuses}
              />
              <FilterBarFacet
                facet={{ id: "model", label: "Model", icon: ServerIcon, options: LOG_MODELS.map((m) => ({ value: m, label: m, count: modelCounts[m] ?? 0 })) }}
                selected={models}
                onSelectedChange={setModels}
              />
            </div>
          }
        />
        <LogsExplorerQuery tokens={tokens} onTokensChange={setTokens} />
        <DashboardPanel
          title="Requests over time"
          description={`Per minute, ${minuteLabel(span[0])} to ${minuteLabel(span[1])} UTC`}
          action={
            range ? (
              <span className="inline-flex h-7 items-center gap-1 rounded-full bg-wash pr-0.5 pl-2.5 text-caption">
                <span className="text-muted-foreground">Window</span>
                <span className="font-medium tabular-nums">
                  {minuteLabel(range[0])} to {minuteLabel(range[1] + 1)}
                </span>
                <button
                  type="button"
                  onClick={() => setRange(null)}
                  aria-label="Clear the time window"
                  className="focus-ring relative grid size-6 place-items-center rounded-full text-ink-3 outline-none transition-[background-color,color,scale] duration-[160ms] after:absolute after:-inset-2 hover:bg-wash-on hover:text-foreground active:scale-[0.96]"
                >
                  <XIcon aria-hidden className="size-3.5" />
                </button>
              </span>
            ) : (
              <span className="hidden text-caption text-muted-foreground @md/panel:inline">Drag to zoom</span>
            )
          }
        >
          <dl className="-mx-3 grid grid-cols-2 gap-px overflow-hidden rounded-md bg-wash text-caption @lg/panel:grid-cols-4">
            {stats.map(([k, v, alert]) => (
              <div key={k} className="flex flex-col gap-0.5 bg-card px-3 py-2">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className={cn("text-label font-medium tabular-nums", alert && "text-destructive")}>{v}</dd>
              </div>
            ))}
          </dl>
          <LogsExplorerHistogram entries={matching} span={span} range={range} onRangeChange={setRange} />
        </DashboardPanel>
        <LogStream
          title="Requests"
          entries={inRange}
          live={live}
          onLiveChange={setLive}
          onSelect={(e) => setSelectedId(e.id)}
          selectedId={selectedId}
          height={460}
        />
      </DashboardShellContent>
      <LogsExplorerSheet entry={selected} onOpenChange={(open) => !open && setSelectedId(null)} />
    </DashboardShell>
  )
}

export { LogsExplorer }
export type { LogsExplorerProps }
