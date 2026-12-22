"use client"

import * as React from "react"
import { Bar, BarChart, BarStack, CartesianGrid, XAxis, YAxis } from "recharts"
import { useReducedMotion } from "motion/react"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartStackSegment, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { BreakdownTable, type BreakdownSegment } from "@/components/dashboard/breakdown-chart-table"

type BreakdownMeasure = "tokens" | "cost" | "requests"
type BreakdownSlice = "model" | "project" | "agent"
type BreakdownRecord = { period: string } & Record<BreakdownSlice, string> & Record<BreakdownMeasure, number>

type BreakdownChartProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  data: BreakdownRecord[]
  defaultMeasure?: BreakdownMeasure
  defaultSlice?: BreakdownSlice
  /** Segments past this many fold into Other. The palette has five hues. */
  maxSegments?: number
  mono?: boolean
}

const MEASURES: Record<BreakdownMeasure, { label: string; format: Intl.NumberFormat; axis: Intl.NumberFormat }> = {
  tokens: {
    label: "Tokens",
    format: new Intl.NumberFormat("en-US"),
    axis: new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }),
  },
  cost: {
    label: "Cost",
    format: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }),
    axis: new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }),
  },
  requests: {
    label: "Requests",
    format: new Intl.NumberFormat("en-US"),
    axis: new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }),
  },
}
const SLICES: { value: BreakdownSlice; label: string }[] = [
  { value: "model", label: "By model" },
  { value: "project", label: "By project" },
  { value: "agent", label: "By agent" },
]
const RULE = "color-mix(in srgb, var(--foreground) 16%, var(--card))"
const MONO = [100, 76, 54, 36, 22].map((n) => `color-mix(in srgb, var(--foreground) ${n}%, var(--card))`)
const share = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 })

function breakdown(data: BreakdownRecord[], measure: BreakdownMeasure, slice: BreakdownSlice, maxSegments: number, mono = false) {
  const totals = new Map<string, number>()
  for (const r of data) totals.set(r[slice], (totals.get(r[slice]) ?? 0) + r[measure])
  const sorted = [...totals].sort((a, b) => b[1] - a[1])
  const keep = sorted.length > maxSegments ? maxSegments - 1 : sorted.length
  const grand = sorted.reduce((s, [, v]) => s + v, 0)
  // Keys are positional so they stay valid CSS custom property names whatever the labels hold.
  const keyOf = new Map(sorted.map(([name], i) => [name, i < keep ? `s${i}` : "other"]))
  const segments: BreakdownSegment[] = sorted.slice(0, keep).map(([name, total], i) => ({
    key: `s${i}`,
    name,
    total,
    share: grand ? total / grand : 0,
    color: mono ? MONO[i % 5] : `var(--chart-${(i % 5) + 1})`,
  }))
  if (keep < sorted.length) {
    const rest = sorted.slice(keep).reduce((s, [, v]) => s + v, 0)
    segments.push({ key: "other", name: `Other (${sorted.length - keep})`, total: rest, share: grand ? rest / grand : 0, color: RULE })
  }
  const rows = new Map<string, Record<string, number | string>>()
  for (const r of data) {
    const row = rows.get(r.period) ?? { period: r.period }
    const key = keyOf.get(r[slice])!
    row[key] = ((row[key] as number | undefined) ?? 0) + r[measure]
    rows.set(r.period, row)
  }
  return { segments, rows: [...rows.values()], grand }
}

function BreakdownChart({
  title = "Usage breakdown",
  data,
  defaultMeasure = "tokens",
  defaultSlice = "model",
  maxSegments = 5,
  mono,
  ...props
}: BreakdownChartProps) {
  const [measure, setMeasure] = React.useState(defaultMeasure)
  const [slice, setSlice] = React.useState(defaultSlice)
  // Who started the highlight matters: the chart dims its own siblings, so only a table hover needs fill opacity.
  const [active, setActive] = React.useState<{ key: string; from: "chart" | "table" } | null>(null)
  const animate = !useReducedMotion()
  const { segments, rows, grand } = breakdown(data, measure, slice, maxSegments, mono)
  const m = MEASURES[measure]
  const sliceLabel = SLICES.find((s) => s.value === slice)!.label.toLowerCase()

  const config = Object.fromEntries(
    segments.map((s) => [s.key, { label: s.name, color: s.color }])
  ) satisfies ChartConfig
  const summary = `${m.label} ${sliceLabel} across ${rows.length} periods, total ${m.format.format(grand)}. ${segments
    .map((s) => `${s.name} ${share.format(s.share)}`)
    .join(", ")}.`

  return (
    <DashboardPanel title={title} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <ToggleGroup aria-label="Measure" size="sm" value={[measure]} onValueChange={(next) => next[0] && setMeasure(next[0] as BreakdownMeasure)}>
          {(Object.keys(MEASURES) as BreakdownMeasure[]).map((k) => (
            <ToggleGroupItem key={k} value={k}>
              {MEASURES[k].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <Select items={SLICES} value={slice} onValueChange={(v) => v && setSlice(v as BreakdownSlice)}>
          <SelectTrigger size="sm" aria-label="Slice" className="px-2.5">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SLICES.map((s) => (
              <SelectItem key={s.value} value={s.value}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ChartContainer
        config={config}
        mono={mono}
        aria-label={summary}
        className="aspect-auto h-60 w-full"
        onPointerLeave={() => setActive(null)}
      >
        <BarChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="period" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={16} />
          <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => m.axis.format(v)} />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                formatter={(value, name, item) => (
                  <>
                    <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: item.color }} />
                    <span className="text-muted-foreground">{config[name as string]?.label}</span>
                    <span className="ml-auto pl-3 font-medium tabular-nums">{m.format.format(Number(value))}</span>
                  </>
                )}
              />
            }
          />
          <ChartLegend content={<ChartLegendContent />} />
          <BarStack radius={[4, 4, 0, 0]}>
            {segments.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                shape={ChartStackSegment}
                fill={`var(--color-${s.key})`}
                fillOpacity={active?.from === "table" && active.key !== s.key ? 0.22 : 1}
                isAnimationActive={animate}
                onMouseEnter={() => setActive({ key: s.key, from: "chart" })}
                className="transition-[fill-opacity] duration-[160ms]"
              />
            ))}
          </BarStack>
        </BarChart>
      </ChartContainer>
      <BreakdownTable
        segments={segments}
        sliceLabel={slice[0].toUpperCase() + slice.slice(1)}
        measureLabel={m.label}
        format={(v) => m.format.format(v)}
        total={grand}
        active={active?.key ?? null}
        onActiveChange={(key) => setActive(key ? { key, from: "table" } : null)}
      />
    </DashboardPanel>
  )
}

export { BreakdownChart }
export type { BreakdownChartProps, BreakdownRecord, BreakdownMeasure, BreakdownSlice }
