"use client"

import * as React from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, XAxis, YAxis } from "recharts"
import { ArrowDownRightIcon, ArrowUpRightIcon, ChartAreaIcon, ChartColumnIcon, ChartLineIcon, ChartSplineIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

/** `color` paints one point apart from the series: its bar, or a dot on the line and area. */
type TrendPoint = { label: string; value: number; previous?: number; color?: string }
type TrendChartType = "line" | "area" | "bar" | "sparkline"

type TrendChartProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title: string
  data: TrendPoint[]
  seriesLabel?: string
  previousLabel?: string
  defaultType?: TrendChartType
  defaultCompare?: boolean
  aggregate?: "sum" | "average" | "last"
  format?: Intl.NumberFormatOptions
  goodDirection?: "up" | "down"
  mono?: boolean
}

const TYPES = [
  { value: "line", label: "Line", Icon: ChartLineIcon },
  { value: "area", label: "Area", Icon: ChartAreaIcon },
  { value: "bar", label: "Bars", Icon: ChartColumnIcon },
  { value: "sparkline", label: "Sparkline", Icon: ChartSplineIcon },
] as const

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" })

function reduce(values: number[], aggregate: TrendChartProps["aggregate"]) {
  if (!values.length) return 0
  if (aggregate === "last") return values[values.length - 1]
  const sum = values.reduce((a, b) => a + b, 0)
  return aggregate === "average" ? sum / values.length : sum
}

function Change({ value, previous, goodDirection }: { value: number; previous: number; goodDirection: "up" | "down" }) {
  const ratio = previous ? (value - previous) / previous : 0
  const good = ratio === 0 ? null : (ratio > 0) === (goodDirection === "up")
  const Icon = ratio < 0 ? ArrowDownRightIcon : ArrowUpRightIcon
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        good === null ? "text-muted-foreground" : good ? "text-ok" : "text-destructive"
      )}
    >
      {ratio !== 0 && <Icon aria-hidden className="size-3.5" />}
      {percent.format(ratio)}
    </span>
  )
}

function TrendChart({
  title,
  data,
  seriesLabel = "This period",
  previousLabel = "Previous period",
  defaultType = "area",
  defaultCompare = true,
  aggregate = "sum",
  format,
  goodDirection = "up",
  mono,
  ...props
}: TrendChartProps) {
  const [type, setType] = React.useState<TrendChartType>(defaultType)
  const canCompare = data.some((d) => d.previous != null)
  const [compareOn, setCompareOn] = React.useState(defaultCompare)
  const compare = canCompare && compareOn
  const animate = !useReducedMotion()
  const id = React.useId().replace(/:/g, "")
  const full = new Intl.NumberFormat("en-US", format)
  const axis = new Intl.NumberFormat("en-US", { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 2 })

  const total = reduce(data.map((d) => d.value), aggregate)
  const prevTotal = reduce(data.map((d) => d.previous ?? 0), aggregate)
  const peak = data.reduce<TrendPoint | null>((p, d) => (!p || d.value > p.value ? d : p), null)
  const low = data.reduce<TrendPoint | null>((p, d) => (!p || d.value < p.value ? d : p), null)
  const aggregateWord = aggregate === "sum" ? "Total" : aggregate === "average" ? "Average" : "Latest"
  const summary = [
    `${title}, ${data.length} points from ${data[0]?.label ?? ""} to ${data[data.length - 1]?.label ?? ""}.`,
    `${aggregateWord} ${full.format(total)}.`,
    canCompare && prevTotal ? `${percent.format((total - prevTotal) / prevTotal)} on the previous period.` : "",
    peak ? `Peak ${full.format(peak.value)} on ${peak.label}.` : "",
  ].join(" ")

  const config = {
    value: { label: seriesLabel, color: "var(--chart-1)" },
    previous: { label: previousLabel, color: "color-mix(in srgb, var(--foreground) 36%, var(--card))" },
  } satisfies ChartConfig

  const spark = type === "sparkline"
  const stats: [string, TrendPoint | null | undefined][] = [
    ["Low", low],
    ["Peak", peak],
    ["Latest", data[data.length - 1]],
  ]
  const axes = !spark && (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={20} />
      <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => axis.format(v)} />
    </>
  )
  const tooltip = (
    <ChartTooltip
      cursor={!spark}
      content={({ active, payload }) => {
        const point = payload?.[0]?.payload as TrendPoint | undefined
        if (!active || !point) return null
        return (
          <div className="grid min-w-40 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
            <div className="font-medium">{point.label}</div>
            <Row color={point.color ?? "var(--color-value)"} label={seriesLabel} value={full.format(point.value)} />
            {compare && point.previous != null && (
              <>
                <Row color="var(--color-previous)" label={previousLabel} value={full.format(point.previous)} />
                <div className="flex items-center justify-between gap-3 pt-1.5 shadow-[0_-1px_0_var(--border)]">
                  <span className="text-muted-foreground">Change</span>
                  <span className="flex">
                    <Change value={point.value} previous={point.previous} goodDirection={goodDirection} />
                  </span>
                </div>
              </>
            )}
          </div>
        )
      }}
    />
  )
  const legend = compare ? <ChartLegend content={<ChartLegendContent />} /> : null
  const margin = { left: 0, right: 8, top: 8, bottom: 0 }
  const dot = data.some((d) => d.color)
    ? ({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) => {
        const color = index == null ? undefined : data[index]?.color
        return color ? <circle key={index} cx={cx} cy={cy} r={4} fill={color} stroke="var(--card)" strokeWidth={2} /> : <g key={index} />
      }
    : false

  let chart: React.ReactElement
  if (type === "bar") {
    chart = (
      <BarChart data={data} margin={margin} barGap={2}>
        {axes}
        {tooltip}
        {legend}
        {compare && <Bar dataKey="previous" fill="var(--color-previous)" radius={[3, 3, 0, 0]} isAnimationActive={animate} />}
        <Bar dataKey="value" fill="var(--color-value)" radius={[3, 3, 0, 0]} isAnimationActive={animate}>
          {data.map((d, i) => (
            <Cell key={i} fill={d.color ?? "var(--color-value)"} />
          ))}
        </Bar>
      </BarChart>
    )
  } else if (type === "area") {
    chart = (
      <AreaChart data={data} margin={margin}>
        <defs>
          <linearGradient id={`${id}-value`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.4} />
            <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        {axes}
        {tooltip}
        {legend}
        {compare && (
          <Area dataKey="previous" type="monotone" fill="none" stroke="var(--color-previous)" strokeWidth={1.5} strokeDasharray="4 4" isAnimationActive={animate} animationDuration={820} />
        )}
        <Area dataKey="value" type="monotone" fill={`url(#${id}-value)`} stroke="var(--color-value)" strokeWidth={2} dot={dot} isAnimationActive={animate} animationDuration={820} />
      </AreaChart>
    )
  } else {
    chart = (
      <LineChart data={data} margin={spark ? { left: 4, right: 4, top: 6, bottom: 6 } : margin}>
        {axes}
        {spark && <YAxis hide domain={["dataMin", "dataMax"]} />}
        {tooltip}
        {legend}
        {compare && (
          <Line dataKey="previous" type="monotone" dot={false} stroke="var(--color-previous)" strokeWidth={1.5} strokeDasharray="4 4" isAnimationActive={animate} animationDuration={820} />
        )}
        <Line dataKey="value" type="monotone" dot={dot} stroke="var(--color-value)" strokeWidth={2} isAnimationActive={animate} animationDuration={820} />
      </LineChart>
    )
  }

  return (
    <DashboardPanel
      title={title}
      action={
        <ToggleGroup
          aria-label="Chart type"
          size="sm"
          value={[type]}
          onValueChange={(next) => next[0] && setType(next[0] as TrendChartType)}
        >
          {TYPES.map(({ value, label, Icon }) => (
            <ToggleGroupItem key={value} value={value} aria-label={label} className="px-0">
              <Icon />
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
      {...props}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="text-caption text-muted-foreground">{aggregateWord}</p>
          <div className="flex flex-wrap items-baseline gap-x-2">
            <NumberTicker value={total} format={{ ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }} className="text-figure font-medium" />
            {compare && prevTotal > 0 && (
              <span className="text-ui">
                <Change value={total} previous={prevTotal} goodDirection={goodDirection} />
              </span>
            )}
          </div>
        </div>
        {canCompare && (
          <Toggle size="sm" variant="outline" pressed={compareOn} onPressedChange={setCompareOn} className="data-pressed:bg-wash">
            Compare
          </Toggle>
        )}
      </div>
      <ChartContainer
        config={config}
        mono={mono}
        aria-label={summary}
        className={cn("aspect-auto w-full", spark ? "h-24" : compare ? "h-60" : "h-52")}
      >
        {chart}
      </ChartContainer>
      {spark && (
        <dl className="grid grid-cols-3 gap-2 text-caption">
          {stats.map(([label, p]) => (
            <div key={label} className="min-w-0 rounded-sm bg-wash-faint px-2.5 py-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="truncate font-medium tabular-nums">{p ? full.format(p.value) : "None"}</dd>
              <dd className="truncate text-muted-foreground">{p?.label}</dd>
            </div>
          ))}
        </dl>
      )}
    </DashboardPanel>
  )
}

function Row({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: color }} />
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto font-medium tabular-nums">{value}</span>
    </div>
  )
}

export { TrendChart }
export type { TrendChartProps, TrendPoint, TrendChartType }
