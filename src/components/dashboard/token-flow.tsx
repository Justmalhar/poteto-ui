"use client"

import * as React from "react"
import { TriangleAlertIcon, WaypointsIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ChartViewToggle, type ChartView } from "@/components/dashboard/chart-view-toggle"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { FlowChart, samePick } from "@/components/dashboard/token-flow-chart"
import { amount, COLUMNS, fold, matches, nodesOf, type FlowMeasure, type FlowNode, type FlowPick, type TokenFlowRecord } from "@/components/dashboard/token-flow-model"

type TokenFlowProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  data: TokenFlowRecord[]
  defaultMeasure?: FlowMeasure
  /** Isolate a node or a ribbon at the start. */
  defaultPinned?: FlowPick
  onPinnedChange?: (pick: FlowPick | null) => void
  /** Sources and models under this share fold into Other. */
  minShare?: number
  mono?: boolean
}

const compact = { notation: "compact", maximumFractionDigits: 1 } as const
const MEASURES: Record<FlowMeasure, { label: string; format: Intl.NumberFormat }> = {
  cost: { label: "Cost", format: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }) },
  tokens: { label: "Tokens", format: new Intl.NumberFormat("en-US", compact) },
  requests: { label: "Requests", format: new Intl.NumberFormat("en-US", compact) },
}
const share = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })

/** The same nodes as ranked bars, for panels too narrow for a readable flow. */
function FlowBars({
  nodes,
  records,
  measure,
  active,
  pinned,
  useful,
  format,
  onHover,
  onPin,
}: {
  nodes: FlowNode[]
  records: TokenFlowRecord[]
  measure: FlowMeasure
  active: FlowPick | null
  pinned: FlowPick | null
  useful: string
  format: (value: number) => string
  onHover: (pick: FlowPick | null) => void
  onPin: (pick: FlowPick) => void
}) {
  const max = Math.max(1, ...nodes.map((n) => n.total))
  return (
    <div className="flex flex-col gap-4" onPointerLeave={() => onHover(null)}>
      {COLUMNS.map((column) => (
        <div key={column.key}>
          <h3 className="text-caption font-medium text-muted-foreground">{column.label}</h3>
          <ul className="mt-1">
            {nodes
              .filter((n) => n.column === column.key)
              .map((n) => {
                const pick = { [n.column]: n.name }
                const hidden = active?.[n.column] !== undefined && active[n.column] !== n.name
                const lit = !active ? n : hidden ? { total: 0, wasted: 0 } : amount(records, measure, { ...pick, ...active })
                const parts = [
                  { key: "useful", value: lit.total - lit.wasted, className: "", style: { background: useful } },
                  { key: "wasted", value: lit.wasted, className: "bg-destructive", style: {} },
                  { key: "rest", value: n.total - lit.total, className: "bg-rule", style: {} },
                ].filter((p) => p.value > 0)
                return (
                  <li key={n.name}>
                    <button
                      type="button"
                      aria-pressed={samePick(pinned, pick)}
                      onPointerEnter={(event) => event.pointerType === "mouse" && onHover(pick)}
                      onClick={() => onPin(pick)}
                      className="-mx-2 flex w-[calc(100%+1rem)] flex-col gap-1.5 rounded-sm px-2 py-1.5 text-left outline-none transition-colors duration-[160ms] hover:bg-wash-faint focus-visible:shadow-focus aria-pressed:bg-wash motion-reduce:transition-none"
                    >
                      <span className="flex w-full items-baseline justify-between gap-3 text-ui">
                        <span className={cn("min-w-0 truncate font-medium", active && !lit.total && "text-muted-foreground")}>{n.name}</span>
                        <span className="shrink-0 tabular-nums">
                          {lit.total > 0 && format(lit.total)}
                          {lit.wasted > 0 && n.column !== "outcome" && <span className="ml-2 text-destructive-ink">{format(lit.wasted)} wasted</span>}
                        </span>
                      </span>
                      <span aria-hidden className="block w-full">
                        <span className="flex h-1.5 min-w-1 gap-0.5 overflow-hidden rounded-full" style={{ width: `${(n.total / max) * 100}%` }}>
                          {parts.map((p) => (
                            <span key={p.key} className={cn("h-full min-w-0.5", p.className)} style={{ ...p.style, flexGrow: p.value, flexBasis: 0 }} />
                          ))}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
          </ul>
        </div>
      ))}
    </div>
  )
}

function FlowTable({ records, measure, total, format }: { records: TokenFlowRecord[]; measure: FlowMeasure; total: number; format: (value: number) => string }) {
  // Folding can leave several records on one path.
  const rows = new Map<string, TokenFlowRecord>()
  for (const r of records) {
    const key = [r.source, r.model, r.outcome].join("\n")
    const row = rows.get(key)
    rows.set(key, row ? { ...row, [measure]: row[measure] + r[measure] } : r)
  }
  return (
    <div role="region" aria-label="Every path" tabIndex={0} className="max-h-90 overflow-y-auto overscroll-contain rounded-sm outline-none focus-visible:shadow-focus">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="pl-0">Source</TableHead>
            <TableHead>Model</TableHead>
            <TableHead>Outcome</TableHead>
            <TableHead numeric>{MEASURES[measure].label}</TableHead>
            <TableHead numeric className="pr-0">
              Share
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {[...rows.values()]
            .sort((a, b) => b[measure] - a[measure])
            .map((r) => (
              <TableRow key={r.source + r.model + r.outcome}>
                <TableCell className="pl-0 font-medium">{r.source}</TableCell>
                <TableCell>{r.model}</TableCell>
                <TableCell>
                  <span className="flex items-center gap-1.5">
                    {r.wasted && <TriangleAlertIcon aria-label="Wasted" className="size-3.5 shrink-0 text-destructive" />}
                    {r.outcome}
                  </span>
                </TableCell>
                <TableCell numeric>{format(r[measure])}</TableCell>
                <TableCell numeric className="pr-0 text-muted-foreground">
                  {share.format(r[measure] / total)}
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  )
}

function TokenFlow({ title = "Token flow", data, defaultMeasure = "cost", defaultPinned, onPinnedChange, minShare = 0.03, mono, ...props }: TokenFlowProps) {
  const [measure, setMeasure] = React.useState(defaultMeasure)
  const [view, setView] = React.useState<ChartView>("chart")
  const [hovered, setHovered] = React.useState<FlowPick | null>(null)
  const [pinnedState, setPinned] = React.useState<FlowPick | null>(defaultPinned ?? null)
  const records = React.useMemo(() => fold(data, measure, minShare), [data, measure, minShare])
  const nodes = React.useMemo(() => nodesOf(records, measure), [records, measure])

  // Another measure or new data can fold the pinned name away.
  const pinned = pinnedState && records.some((r) => matches(r, pinnedState)) ? pinnedState : null
  const active = hovered ?? pinned
  const { total, wasted } = amount(records, measure, active ?? {})
  const grand = amount(records, measure)
  const format = (v: number) => MEASURES[measure].format.format(v)
  const useful = mono ? "var(--foreground)" : "var(--chart-1)"
  const scope = active ? COLUMNS.flatMap(({ key }) => active[key] ?? []).join(" to ") : `Total ${MEASURES[measure].label.toLowerCase()}`
  const pin = (pick: FlowPick) => {
    const next = samePick(pinned, pick) ? null : pick
    setPinned(next)
    onPinnedChange?.(next)
  }
  const worst = nodes.filter((n) => n.column === "source").sort((a, b) => b.wasted - a.wasted)[0]
  const summary = `${MEASURES[measure].label} from source to model to outcome. ${format(grand.total)} in total, ${format(grand.wasted)} wasted. ${
    worst?.wasted ? `${worst.name} wasted the most, ${format(worst.wasted)}.` : ""
  }`

  return (
    <DashboardPanel title={title} action={<ChartViewToggle view={view} onViewChange={setView} icon={<WaypointsIcon />} />} {...props}>
      <div
        className="flex flex-col gap-4"
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !pinned) return
          event.stopPropagation()
          setHovered(null)
          pin(pinned)
        }}
      >
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <dl className="flex min-w-0 gap-x-8">
            <div className="min-w-0">
              <dt className="truncate text-caption text-muted-foreground">{scope}</dt>
              <dd className="text-figure font-medium">{format(total)}</dd>
            </div>
            <div className="shrink-0">
              <dt className="flex items-center gap-1.5 text-caption text-muted-foreground">
                <span aria-hidden className="size-2 rounded-dot bg-destructive" />
                Wasted
              </dt>
              <dd className="flex items-baseline gap-2">
                <span className="text-figure font-medium">{format(wasted)}</span>
                <span className="text-ui font-medium text-muted-foreground">{share.format(total ? wasted / total : 0)}</span>
              </dd>
            </div>
          </dl>
          <ToggleGroup aria-label="Measure" size="sm" value={[measure]} onValueChange={(next) => next[0] && setMeasure(next[0] as FlowMeasure)}>
            {(Object.keys(MEASURES) as FlowMeasure[]).map((key) => (
              <ToggleGroupItem key={key} value={key}>
                {MEASURES[key].label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
        {records.length > 0 &&
          (view === "table" ? (
            <FlowTable records={records} measure={measure} total={grand.total} format={format} />
          ) : (
            <>
              <div className="@xl/panel:hidden">
                <FlowBars {...{ nodes, records, measure, active, pinned, useful, format, onPin: pin }} onHover={setHovered} />
              </div>
              <div className="hidden @xl/panel:block">
                <FlowChart {...{ records, measure, nodes, active, pinned, summary, useful, format, onPin: pin }} onHover={setHovered} />
              </div>
            </>
          ))}
      </div>
    </DashboardPanel>
  )
}

export { TokenFlow }
export type { TokenFlowProps, TokenFlowRecord, FlowMeasure, FlowPick }
