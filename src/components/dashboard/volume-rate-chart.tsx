"use client"

import * as React from "react"
import { Bar, CartesianGrid, ComposedChart, getNiceTickValues, Label, Line, ReferenceArea, XAxis, YAxis } from "recharts"
import { ChartNoAxesCombinedIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ChartViewToggle, type ChartView } from "@/components/dashboard/chart-view-toggle"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type VolumeRatePoint = { label: string; /** Everything counted in the period. */ volume: number; /** How many of those failed. */ failed: number }
type VolumeIncident = { /** Labels of the first and last period it touched. */ from: string; to: string; title: string }

type VolumeRateChartProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  data: VolumeRatePoint[]
  volumeLabel?: string
  rateLabel?: string
  /** Periods with less volume keep a faint, dashed rate and never count as the worst. */
  minVolume?: number
  incidents?: VolumeIncident[]
  mono?: boolean
}

const number = new Intl.NumberFormat("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 })
const config = {
  volume: { label: "Volume", color: "var(--chart-1)" },
  rate: { label: "Rate", color: "var(--destructive)" },
} satisfies ChartConfig

function VolumeRateChart({
  title = "Requests and errors",
  data,
  volumeLabel = "Requests",
  rateLabel = "Error rate",
  minVolume = 100,
  incidents = [],
  mono,
  ...props
}: VolumeRateChartProps) {
  const [view, setView] = React.useState<ChartView>("chart")
  const [active, setActive] = React.useState<number | null>(null)
  const sync = React.useId()
  const animate = !useReducedMotion()
  const rows = data.map((d) => {
    const rate = d.volume ? d.failed / d.volume : null
    return { ...d, rate, trusted: d.volume >= minVolume ? rate : null }
  })
  const thin = rows.some((r) => r.trusted === null)
  const volume = data.reduce((sum, d) => sum + d.volume, 0)
  const failed = data.reduce((sum, d) => sum + d.failed, 0)
  const worst = rows.reduce<(typeof rows)[number] | null>((w, r) => (r.trusted !== null && (!w || r.trusted > w.trusted!) ? r : w), null)
  // The axis fits the rates worth reading. A swing on a handful of requests may run off the top instead of flattening the rest.
  const ceiling = worst ? getNiceTickValues([0, Math.max(0.01, worst.trusted! * 1.15)], 4) : null
  const clipped = ceiling !== null && rows.some((r) => (r.rate ?? 0) > ceiling[ceiling.length - 1])
  const bands = incidents.filter((i) => data.some((d) => d.label === i.from) && data.some((d) => d.label === i.to))
  const summary = `${title}, ${data[0]?.label} to ${data.at(-1)?.label}. ${number.format(volume)} ${volumeLabel.toLowerCase()}, ${rateLabel.toLowerCase()} ${percent.format(volume ? failed / volume : 0)}. ${
    worst ? `Worst at ${worst.label}, ${percent.format(worst.trusted!)}.` : ""
  } ${bands.map((b) => `${b.title}, ${b.from} to ${b.to}.`).join(" ")}`

  const margin = { left: 0, right: 8, top: bands.length ? 24 : 8, bottom: 8 }
  // Two plots on one time axis. A second value axis on one plot would let its scale suggest a link that is not there.
  const shared = (numbers: boolean) => (
    <>
      {bands.map((b, i) => (
        <ReferenceArea key={b.title + b.from} x1={b.from} x2={b.to} fill="var(--foreground)" fillOpacity={active === i ? 0.13 : 0.06} stroke="none" ifOverflow="visible">
          {numbers && <Label value={i + 1} position="top" offset={8} className="fill-foreground text-meta font-medium tabular-nums" />}
        </ReferenceArea>
      ))}
      <CartesianGrid vertical={false} />
    </>
  )

  return (
    <DashboardPanel title={title} action={<ChartViewToggle view={view} onViewChange={setView} icon={<ChartNoAxesCombinedIcon />} />} {...props}>
      {data.length > 0 && (
        <>
          <dl className="flex flex-wrap gap-x-8 gap-y-2">
            {[
              [rateLabel, percent.format(volume ? failed / volume : 0)],
              [volumeLabel, compact.format(volume)],
              ...(worst ? [[`Worst, ${worst.label}`, percent.format(worst.trusted!)]] : []),
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-caption text-muted-foreground">{k}</dt>
                <dd className="text-heading font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {view === "table" ? (
            <div role="region" aria-label={`${title} by period`} tabIndex={0} className="max-h-80 overflow-y-auto overscroll-contain rounded-sm outline-none focus-visible:shadow-focus">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="pl-0">Period</TableHead>
                    <TableHead numeric>{volumeLabel}</TableHead>
                    <TableHead numeric>Failed</TableHead>
                    <TableHead numeric className="pr-0">
                      {rateLabel}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.label}>
                      <TableCell className="pl-0 font-medium tabular-nums">{r.label}</TableCell>
                      <TableCell numeric>{number.format(r.volume)}</TableCell>
                      <TableCell numeric>{number.format(r.failed)}</TableCell>
                      <TableCell numeric className="pr-0">
                        {r.trusted !== null ? percent.format(r.trusted) : <span className="text-muted-foreground">{r.rate === null ? "No requests" : `${percent.format(r.rate)}, low volume`}</span>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div>
              <p className="text-caption text-muted-foreground">{rateLabel}</p>
              <ChartContainer
                config={config}
                mono={mono}
                aria-label={summary}
                className="aspect-auto h-36 w-full [&_.recharts-surface:focus-visible]:rounded-xs [&_.recharts-surface:focus-visible]:shadow-focus"
              >
                <ComposedChart data={rows} margin={margin} syncId={sync}>
                  {shared(true)}
                  <XAxis dataKey="label" scale="band" hide />
                  <YAxis tickLine={false} axisLine={false} width={44} interval={0} tickCount={4} ticks={ceiling ?? undefined} domain={ceiling ? [0, ceiling[ceiling.length - 1]] : undefined} allowDataOverflow={ceiling !== null} tickFormatter={(v: number) => percent.format(v)} />
                  <ChartTooltip
                    cursor={{ fill: "var(--foreground)", fillOpacity: 0.05 }}
                    content={({ active: on, payload }) => {
                      const r = payload?.[0]?.payload as (typeof rows)[number] | undefined
                      if (!on || !r) return null
                      return (
                        <div className="grid min-w-40 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
                          <div className="font-medium">{r.label}</div>
                          {[
                            [rateLabel, r.rate === null ? "None" : percent.format(r.rate)],
                            ["Failed", number.format(r.failed)],
                            [volumeLabel, number.format(r.volume)],
                          ].map(([k, v]) => (
                            <div key={k} className="flex justify-between gap-4">
                              <span className="text-muted-foreground">{k}</span>
                              <span className="font-medium tabular-nums">{v}</span>
                            </div>
                          ))}
                          {r.trusted === null && <div className="text-muted-foreground">Too few to judge the rate</div>}
                        </div>
                      )
                    }}
                  />
                  <Line dataKey="rate" type="linear" dot={false} activeDot={false} stroke="var(--color-rate)" strokeOpacity={0.45} strokeWidth={1.5} strokeDasharray="3 4" isAnimationActive={false} />
                  <Line dataKey="trusted" type="linear" dot={false} stroke="var(--color-rate)" strokeWidth={2} isAnimationActive={animate} animationDuration={820} />
                </ComposedChart>
              </ChartContainer>
              <p className="mt-2 text-caption text-muted-foreground">{volumeLabel}</p>
              <ChartContainer config={config} mono={mono} aria-hidden className="aspect-auto h-36 w-full">
                <ComposedChart data={rows} margin={{ ...margin, top: 8, bottom: 0 }} syncId={sync} barCategoryGap="18%" accessibilityLayer={false}>
                  {shared(false)}
                  <XAxis dataKey="label" scale="band" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={20} />
                  <YAxis tickLine={false} axisLine={false} width={44} tickCount={4} tickFormatter={(v: number) => compact.format(v)} />
                  <ChartTooltip cursor={{ fill: "var(--foreground)", fillOpacity: 0.05 }} content={() => null} />
                  <Bar dataKey="volume" fill="var(--color-volume)" radius={[3, 3, 0, 0]} isAnimationActive={animate} />
                </ComposedChart>
              </ChartContainer>
            </div>
          )}
          {(bands.length > 0 || thin) && (
            <div className="flex flex-col gap-1.5 text-caption">
              {bands.length > 0 && (
                <ol aria-label="Incidents" className="flex flex-col">
                  {bands.map((b, i) => (
                    <li key={b.title + b.from}>
                      <button
                        type="button"
                        onPointerEnter={() => setActive(i)}
                        onPointerLeave={() => setActive(null)}
                        onFocus={() => setActive(i)}
                        onBlur={() => setActive(null)}
                        className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-baseline gap-2 rounded-xs px-1.5 py-1 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus motion-reduce:transition-none pointer-coarse:py-3.5"
                      >
                        <span className="w-[18px] shrink-0 rounded-dot bg-wash-on text-center text-meta/[18px] font-medium tabular-nums">{i + 1}</span>
                        <span className="min-w-0 flex-1 text-pretty">{b.title}</span>
                        <span className="shrink-0 text-muted-foreground tabular-nums">{b.from === b.to ? b.from : `${b.from} to ${b.to}`}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
              {thin && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <span aria-hidden className="w-[18px] shrink-0 border-t-[1.5px] border-dashed border-destructive opacity-60" />
                  Under {number.format(minVolume)} {volumeLabel.toLowerCase()}, too few to judge the rate{clipped ? ", so some run off the top" : ""}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </DashboardPanel>
  )
}

export { VolumeRateChart }
export type { VolumeRateChartProps, VolumeRatePoint, VolumeIncident }
