"use client"

import * as React from "react"
import { ChartScatterIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Toggle } from "@/components/ui/toggle"
import { ChartViewToggle, type ChartView } from "@/components/dashboard/chart-view-toggle"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { MapChart } from "@/components/dashboard/quality-cost-map-chart"
import { judge, type JudgedPoint, type QualityCostPoint } from "@/components/dashboard/quality-cost-map-model"

type QualityCostMapProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  data: QualityCostPoint[]
  qualityLabel?: string
  costLabel?: string
  requestsLabel?: string
  /** Scores with fewer graded answers are drawn hollow and left out of the frontier. */
  minSamples?: number
  /** Up to two names to compare at the start. */
  defaultPinned?: string[]
  onPinnedChange?: (names: string[]) => void
  /** Costs often span a hundredfold, so the axis is logarithmic unless turned off. */
  defaultLog?: boolean
  mono?: boolean
}

const quality = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 })
const tick = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const moneyTick = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 2 })
const count = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })
const plain = new Intl.NumberFormat("en-US")
const points = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 })
const times = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/** One sentence a person could act on. */
function compare(a: JudgedPoint, b: JudgedPoint, minSamples: number) {
  const thin = [a, b].find((p) => p.verdict === "unproven")
  if (thin) return `Too early to call. ${thin.name} has ${plain.format(thin.samples)} graded answers and needs ${plain.format(minSamples)}.`
  const [best, other] = a.quality >= b.quality ? [a, b] : [b, a]
  const gap = Math.round((best.quality - other.quality) * 1000) / 10
  const ratio = Math.max(a.cost, b.cost) / Math.min(a.cost, b.cost)
  if (gap === 0) return `Both score the same. ${a.cost <= b.cost ? a.name : b.name} costs less.`
  if (best.cost <= other.cost) return `${best.name} is the better choice. It scores ${points.format(gap)} points higher and ${best.cost === other.cost ? "costs the same" : "costs less"}.`
  return `${best.name} scores ${points.format(gap)} points higher and costs ${times.format(ratio)} times as much.`
}

function verdictText(p: JudgedPoint) {
  if (p.verdict === "frontier") return "Best for its price"
  return p.verdict === "beaten" ? `Beaten by ${p.beatenBy}` : "Too few samples"
}

function Mark({ verdict, accent }: { verdict: JudgedPoint["verdict"]; accent: string }) {
  return (
    <span
      aria-hidden
      className={cn("size-2.5 shrink-0 rounded-full", verdict === "beaten" && "bg-ink-52", verdict === "unproven" && "border-[1.5px] border-dashed border-ink-52")}
      style={verdict === "frontier" ? { background: accent } : undefined}
    />
  )
}

function QualityCostMap({
  title = "Quality against cost",
  data,
  qualityLabel = "Eval score",
  costLabel = "Cost per 1,000 requests",
  requestsLabel = "Requests",
  minSamples = 100,
  defaultPinned = [],
  onPinnedChange,
  defaultLog = true,
  mono,
  ...props
}: QualityCostMapProps) {
  const [view, setView] = React.useState<ChartView>("chart")
  const [log, setLog] = React.useState(defaultLog)
  const [active, setActive] = React.useState<string | null>(null)
  const [pinnedState, setPinned] = React.useState(defaultPinned.slice(0, 2))
  const body = React.useRef<HTMLDivElement>(null)
  const judged = React.useMemo(() => judge(data, minSamples), [data, minSamples])
  const find = (name: string | undefined) => judged.find((p) => p.name === name)
  const chosen = pinnedState.map(find).filter((p): p is JudgedPoint => p !== undefined)
  const pinned = chosen.map((p) => p.name)
  const accent = mono ? "var(--foreground)" : "var(--chart-1)"

  const change = (next: string[]) => {
    setPinned(next)
    onPinnedChange?.(next)
  }
  // A third choice replaces the older of the two.
  const pin = (name: string) => change(pinned.includes(name) ? pinned.filter((n) => n !== name) : [...pinned.slice(-1), name])
  const describe = (p: JudgedPoint) =>
    `${p.name}, ${qualityLabel.toLowerCase()} ${quality.format(p.quality)}, ${money.format(p.cost)} ${costLabel.toLowerCase().replace(/^cost /, "")}, ${count.format(p.requests)} requests, ${plain.format(p.samples)} samples. ${verdictText(p)}.`

  const frontier = judged.filter((p) => p.verdict === "frontier")
  const beaten = judged.filter((p) => p.verdict === "beaten")
  const summary = `${qualityLabel} against ${costLabel.toLowerCase()} for ${judged.length} choices. Best for their price, cheapest first: ${frontier.map((p) => p.name).join(", ")}. ${
    beaten.length ? `Beaten by a better, cheaper choice: ${beaten.map((p) => p.name).join(", ")}.` : ""
  }`
  const hovered = find(active ?? undefined)
  // Pointing at a choice previews it against the one already kept.
  const [a, b] = hovered && !pinned.includes(hovered.name) ? (chosen.length ? [chosen.at(-1)!, hovered] : [hovered]) : chosen
  const rows: { label: string; value: (p: JudgedPoint) => string; diff: (a: JudgedPoint, b: JudgedPoint) => string }[] = [
    { label: qualityLabel, value: (p) => quality.format(p.quality), diff: (p, q) => `${q.quality > p.quality ? "+" : ""}${points.format((q.quality - p.quality) * 100)} pts` },
    { label: costLabel, value: (p) => money.format(p.cost), diff: (p, q) => `${q.cost > p.cost ? "+" : ""}${money.format(q.cost - p.cost)}` },
    { label: requestsLabel, value: (p) => count.format(p.requests), diff: () => "" },
    { label: "Graded answers", value: (p) => plain.format(p.samples), diff: () => "" },
  ]

  return (
    <DashboardPanel title={title} action={<ChartViewToggle view={view} onViewChange={setView} icon={<ChartScatterIcon />} />} {...props}>
      {judged.length > 0 &&
        (view === "table" ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-0">Choice</TableHead>
                <TableHead numeric>{qualityLabel}</TableHead>
                <TableHead numeric>{costLabel}</TableHead>
                <TableHead numeric>{requestsLabel}</TableHead>
                <TableHead numeric className="pr-0">
                  Graded answers
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...judged]
                .sort((p, q) => q.quality - p.quality)
                .map((p) => (
                  <TableRow key={p.name}>
                    <TableCell className="pl-0">
                      <span className="block font-medium">{p.name}</span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-caption text-muted-foreground">
                        <Mark verdict={p.verdict} accent={accent} />
                        {verdictText(p)}
                      </span>
                    </TableCell>
                    <TableCell numeric>{quality.format(p.quality)}</TableCell>
                    <TableCell numeric>{money.format(p.cost)}</TableCell>
                    <TableCell numeric>{count.format(p.requests)}</TableCell>
                    <TableCell numeric className="pr-0">
                      {plain.format(p.samples)}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        ) : (
          <div ref={body} tabIndex={-1} className="flex flex-col gap-4 outline-none">
            <div>
              <div className="flex items-center justify-between gap-3">
                <p className="text-caption text-muted-foreground">{qualityLabel}</p>
                <Toggle size="sm" variant="outline" pressed={log} onPressedChange={setLog}>
                  Log scale
                </Toggle>
              </div>
              <MapChart
                points={judged}
                formatCost={(v) => (Number.isInteger(v) ? moneyTick : money).format(v)}
                formatQuality={(v) => tick.format(v)}
                onActive={setActive}
                onPin={pin}
                {...{ pinned, active, log, accent, summary, describe }}
              />
              <p className="mt-1 text-right text-caption text-muted-foreground">{costLabel}</p>
            </div>
            <ul aria-label="Key" className="flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-muted-foreground">
              <li className="flex items-center gap-1.5">
                <Mark verdict="frontier" accent={accent} />
                Best for its price
              </li>
              {beaten.length > 0 && (
                <li className="flex items-center gap-1.5">
                  <Mark verdict="beaten" accent={accent} />
                  Beaten on both
                </li>
              )}
              {judged.some((p) => p.verdict === "unproven") && (
                <li className="flex items-center gap-1.5">
                  <Mark verdict="unproven" accent={accent} />
                  Under {plain.format(minSamples)} graded answers
                </li>
              )}
              <li>Size shows {requestsLabel.toLowerCase()}</li>
            </ul>
            <div className="flex min-h-48 flex-col gap-2 rounded-sm bg-wash-faint p-3.5">
              {a ? (
                <>
                  <table className="w-full table-fixed text-ui">
                    <thead>
                      <tr className="text-left align-top">
                        <th scope="col" className="w-[35%] pb-2 font-medium text-muted-foreground">
                          <span className="sr-only">Measure</span>
                        </th>
                        {[a, b].map((p, i) =>
                          p ? (
                            <th key={p.name} scope="col" className="pb-2 pl-2 text-right font-medium wrap-break-word">
                              {p.name}
                            </th>
                          ) : (
                            <th key={i} scope="col" className="pb-2 pl-2 text-right font-normal text-muted-foreground">
                              Pick another
                            </th>
                          )
                        )}
                        <th scope="col" className={cn("hidden pb-2 pl-2 text-right font-medium text-muted-foreground", b && "@md/panel:table-cell")}>
                          Difference
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.label}>
                          <th scope="row" className="py-1 text-left font-normal text-muted-foreground">
                            {row.label}
                          </th>
                          <td className="py-1 pl-2 text-right align-bottom font-medium tabular-nums">{row.value(a)}</td>
                          <td className="py-1 pl-2 text-right align-bottom font-medium tabular-nums">{b && row.value(b)}</td>
                          <td className={cn("hidden py-1 pl-2 text-right align-bottom text-muted-foreground tabular-nums", b && "@md/panel:table-cell")}>{b && row.diff(a, b)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-border pt-2.5">
                    <p aria-live="polite" className="text-ui font-medium text-pretty">
                      {b ? compare(a, b, minSamples) : `${verdictText(a)}.`}
                    </p>
                    {pinned.length > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="-my-1 -mr-2"
                        onClick={() => {
                          change([])
                          body.current?.focus({ preventScroll: true })
                        }}
                      >
                        <XIcon aria-hidden data-icon="inline-start" />
                        Clear
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="text-ui font-medium">Press two choices to compare them</p>
                  {beaten.length > 0 && (
                    <ul className="flex flex-col gap-1 text-ui text-muted-foreground">
                      {beaten.slice(0, 4).map((p) => (
                        <li key={p.name}>
                          <span className="font-medium text-foreground">{p.beatenBy}</span> {find(p.beatenBy)!.quality > p.quality && find(p.beatenBy)!.cost < p.cost ? "beats" : "matches or beats"} {p.name} on score and price
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
    </DashboardPanel>
  )
}

export { QualityCostMap }
export type { QualityCostMapProps, QualityCostPoint }
