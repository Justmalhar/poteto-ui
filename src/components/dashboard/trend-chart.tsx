"use client"

import * as React from "react"
import { Area, AreaChart, Bar, BarChart, BarStack, CartesianGrid, Cell, Line, LineChart, XAxis, YAxis } from "recharts"
import { ChartAreaIcon, ChartColumnIcon, ChartLineIcon, ChartSplineIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartStackSegment, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import {
  Change,
  EndLabels,
  EventPins,
  percent,
  RangeBrush,
  Row,
  UnfinishedVeil,
  useWidth,
  type TrendEvent,
  type TrendPoint,
  type TrendSeries,
} from "@/components/dashboard/trend-chart-parts"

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
  /** Splits each point into parts read from its `values`. Summed metrics stack; averages and latest values overlay. */
  series?: TrendSeries[]
  /** The last point is still counting. It is drawn hatched and left out of the change, the average and the peak. */
  unfinished?: boolean
  /** Deploys, prompt changes and incidents to mark on the plot and list under it. */
  events?: TrendEvent[]
  /** Range of the value axis. Bars and areas should keep their zero. */
  domain?: [number | "auto", number | "auto"]
  /** Show a strip under the plot to narrow the range. */
  brush?: boolean
  /** First and last point shown at the start, as indexes into `data`. */
  defaultRange?: [number, number]
}

const TYPES = [
  { value: "line", label: "Line", Icon: ChartLineIcon },
  { value: "area", label: "Area", Icon: ChartAreaIcon },
  { value: "bar", label: "Bars", Icon: ChartColumnIcon },
  { value: "sparkline", label: "Sparkline", Icon: ChartSplineIcon },
] as const

function reduce(values: number[], aggregate: TrendChartProps["aggregate"]) {
  if (!values.length) return 0
  if (aggregate === "last") return values[values.length - 1]
  const sum = values.reduce((a, b) => a + b, 0)
  return aggregate === "average" ? sum / values.length : sum
}

function TrendChart({
  title,
  data: all,
  seriesLabel = "This period",
  previousLabel = "Previous period",
  defaultType = "area",
  defaultCompare = true,
  aggregate = "sum",
  format,
  goodDirection = "up",
  mono,
  series,
  unfinished = false,
  events,
  domain,
  brush = false,
  defaultRange,
  ...props
}: TrendChartProps) {
  const lastIndex = Math.max(0, all.length - 1)
  const [picked, setPicked] = React.useState<[number, number] | null>(defaultRange ?? null)
  const [activeEvent, setActiveEvent] = React.useState<string | null>(null)
  const [measure, width] = useWidth()
  // New data can be shorter than the range someone picked on the old data.
  const range: [number, number] = brush && picked && picked[1] <= lastIndex ? picked : [0, lastIndex]
  const data = all.slice(range[0], range[1] + 1)
  const open = unfinished && range[1] === lastIndex && data.length > 1
  const finished = open ? data.slice(0, -1) : data
  const multi = !!series?.length
  const [type, setType] = React.useState<TrendChartType>(defaultType)
  const canCompare = data.some((d) => d.previous != null)
  const [compareOn, setCompareOn] = React.useState(defaultCompare)
  const compare = canCompare && compareOn
  const ghost = compare && !multi
  const animate = !useReducedMotion()
  const id = React.useId().replace(/:/g, "")
  const full = new Intl.NumberFormat("en-US", format)
  const axis = new Intl.NumberFormat("en-US", { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 2 })

  // A sum may count the open period and say so. Everything that compares uses finished periods only.
  const total = reduce((aggregate === "sum" ? data : finished).map((d) => d.value), aggregate)
  const doneTotal = reduce(finished.map((d) => d.value), aggregate)
  const prevTotal = reduce(finished.map((d) => d.previous ?? 0), aggregate)
  const peak = finished.reduce<TrendPoint | null>((p, d) => (!p || d.value > p.value ? d : p), null)
  const low = finished.reduce<TrendPoint | null>((p, d) => (!p || d.value < p.value ? d : p), null)
  const aggregateWord = aggregate === "sum" ? (open ? "Total so far" : "Total") : aggregate === "average" ? "Average" : "Latest"
  const stacked = multi && aggregate === "sum"
  // Positional keys stay valid CSS custom property names whatever the caller's keys hold.
  const parts = (series ?? []).map((s, i) => ({
    ...s,
    id: `s${i}`,
    color: s.color ?? `var(--chart-${(i % 5) + 1})`,
    total: reduce((stacked ? data : finished).map((d) => d.values?.[s.key] ?? 0), aggregate),
  }))
  const pins = [...new Set((events ?? []).map((e) => e.at))]
    .filter((at) => data.some((d) => d.label === at))
    .sort((a, b) => data.findIndex((d) => d.label === a) - data.findIndex((d) => d.label === b))
    .map((at, i) => ({ at, number: String(i + 1), titles: events!.filter((e) => e.at === at).map((e) => e.title) }))
  const summary = [
    `${title}, ${data.length} points from ${data[0]?.label ?? ""} to ${data[data.length - 1]?.label ?? ""}.`,
    `${aggregateWord} ${full.format(total)}.`,
    canCompare && prevTotal ? `${percent.format((doneTotal - prevTotal) / prevTotal)} on the previous period.` : "",
    peak ? `Peak ${full.format(peak.value)} on ${peak.label}.` : "",
    parts.map((p) => `${p.label} ${full.format(p.total)}.`).join(" "),
    open ? `${data[data.length - 1].label} is not finished.` : "",
  ].join(" ")

  const config: ChartConfig = multi
    ? Object.fromEntries(parts.map((p) => [p.id, { label: p.label, color: p.color }]))
    : {
        value: { label: seriesLabel, color: "var(--chart-1)" },
        previous: { label: previousLabel, color: "color-mix(in srgb, var(--foreground) 36%, var(--card))" },
      }

  const spark = type === "sparkline"
  const stats: [string, TrendPoint | null | undefined][] = [
    ["Low", low],
    ["Peak", peak],
    ["Latest", finished[finished.length - 1]],
  ]
  const axes = !spark && (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={20} />
      <YAxis domain={type === "line" ? domain : undefined} tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => axis.format(v)} />
    </>
  )
  const tooltip = (
    <ChartTooltip
      cursor={!spark}
      content={({ active, payload }) => {
        const point = payload?.[0]?.payload as TrendPoint | undefined
        if (!active || !point) return null
        const counting = open && point.label === data[data.length - 1].label
        const pin = pins.find((p) => p.at === point.label)
        // Lines read top to bottom in the tooltip as they do on the plot. A stack is listed from its top part down.
        const listed = stacked ? [...parts].reverse() : [...parts].sort((a, b) => (point.values?.[b.key] ?? 0) - (point.values?.[a.key] ?? 0))
        return (
          <div className="grid min-w-40 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
            <div className="flex justify-between gap-3 font-medium">
              <span>{point.label}</span>
              {counting && <span className="text-muted-foreground">So far</span>}
            </div>
            {multi && !spark ? (
              listed.map((p) => <Row key={p.id} color={`var(--color-${p.id})`} label={p.label} value={full.format(point.values?.[p.key] ?? 0)} />)
            ) : (
              <Row color={point.color ?? (multi ? "var(--foreground)" : "var(--color-value)")} label={seriesLabel} value={full.format(point.value)} />
            )}
            {stacked && !spark && (
              <div className="flex justify-between gap-3 pt-1.5 shadow-[0_-1px_0_var(--border)]">
                <span className="text-muted-foreground">Total</span>
                <span className="font-medium tabular-nums">{full.format(point.value)}</span>
              </div>
            )}
            {pin && <div className="max-w-56 text-pretty text-muted-foreground">{pin.titles.join(", ")}</div>}
            {ghost && point.previous != null && (
              <>
                <Row color="var(--color-previous)" label={previousLabel} value={full.format(point.previous)} />
                {!counting && <div className="flex items-center justify-between gap-3 pt-1.5 shadow-[0_-1px_0_var(--border)]">
                  <span className="text-muted-foreground">Change</span>
                  <span className="flex">
                    <Change value={point.value} previous={point.previous} goodDirection={goodDirection} />
                  </span>
                </div>}
              </>
            )}
          </div>
        )
      }}
    />
  )
  const named = multi && type === "line" && width >= 420
  const legend = ghost || (multi && !spark && !named) ? <ChartLegend content={<ChartLegendContent />} /> : null
  const pinned = pins.length > 0 && !spark
  const margin = {
    left: 0,
    right: named ? 24 + Math.max(...parts.map((p) => p.label.length)) * 6.6 : 8,
    top: pinned ? 46 : 8,
    bottom: 0,
  }
  const overlays = !spark && (
    <>
      {open && <UnfinishedVeil id={`${id}-veil`} from={data[data.length - 2].label} to={data[data.length - 1].label} bars={type === "bar"} />}
      {pinned && <EventPins pins={pins} active={activeEvent} />}
      {named && (
        <EndLabels
          at={data[data.length - 1].label}
          items={parts.map((p) => ({ key: p.id, label: p.label, value: data[data.length - 1].values?.[p.key] ?? 0 }))}
        />
      )}
    </>
  )
  const rows = multi ? data.map((d) => ({ ...d, ...Object.fromEntries(parts.map((p) => [p.id, d.values?.[p.key] ?? 0])) })) : data
  const dot = data.some((d) => d.color)
    ? ({ cx, cy, index }: { cx?: number; cy?: number; index?: number }) => {
        const color = index == null ? undefined : data[index]?.color
        return color ? <circle key={index} cx={cx} cy={cy} r={4} fill={color} stroke="var(--card)" strokeWidth={2} /> : <g key={index} />
      }
    : false

  let chart: React.ReactElement
  if (type === "bar") {
    chart = (
      <BarChart data={rows} margin={margin} barGap={2}>
        {axes}
        {tooltip}
        {legend}
        {ghost && <Bar dataKey="previous" fill="var(--color-previous)" radius={[3, 3, 0, 0]} isAnimationActive={animate} />}
        {stacked ? (
          <BarStack radius={[3, 3, 0, 0]}>
            {parts.map((p) => (
              <Bar key={p.id} dataKey={p.id} shape={ChartStackSegment} fill={`var(--color-${p.id})`} isAnimationActive={animate} />
            ))}
          </BarStack>
        ) : multi ? (
          parts.map((p) => <Bar key={p.id} dataKey={p.id} fill={`var(--color-${p.id})`} radius={[3, 3, 0, 0]} isAnimationActive={animate} />)
        ) : (
          <Bar dataKey="value" fill="var(--color-value)" radius={[3, 3, 0, 0]} isAnimationActive={animate}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.color ?? "var(--color-value)"} />
            ))}
          </Bar>
        )}
        {overlays}
      </BarChart>
    )
  } else if (type === "area") {
    chart = (
      <AreaChart data={rows} margin={margin}>
        <defs>
          <linearGradient id={`${id}-value`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.4} />
            <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        {axes}
        {tooltip}
        {legend}
        {ghost && (
          <Area dataKey="previous" type="monotone" fill="none" stroke="var(--color-previous)" strokeWidth={1.5} strokeDasharray="4 4" isAnimationActive={animate} animationDuration={820} />
        )}
        {multi
          ? parts.map((p) => (
              <Area
                key={p.id}
                dataKey={p.id}
                type="monotone"
                stackId={stacked ? "all" : undefined}
                fill={`var(--color-${p.id})`}
                fillOpacity={stacked ? 0.28 : 0.06}
                stroke={`var(--color-${p.id})`}
                strokeWidth={2}
                isAnimationActive={animate}
                animationDuration={820}
              />
            ))
          : (<Area dataKey="value" type="monotone" fill={`url(#${id}-value)`} stroke="var(--color-value)" strokeWidth={2} dot={dot} isAnimationActive={animate} animationDuration={820} />)}
        {overlays}
      </AreaChart>
    )
  } else {
    chart = (
      <LineChart data={spark ? rows.slice(0, finished.length) : rows} margin={spark ? { left: 4, right: 4, top: 6, bottom: 6 } : margin}>
        {axes}
        {spark && <YAxis hide domain={["dataMin", "dataMax"]} />}
        {tooltip}
        {legend}
        {ghost && (
          <Line dataKey="previous" type="monotone" dot={false} stroke="var(--color-previous)" strokeWidth={1.5} strokeDasharray="4 4" isAnimationActive={animate} animationDuration={820} />
        )}
        {multi && !spark
          ? parts.map((p) => (
              <Line key={p.id} dataKey={p.id} type="monotone" dot={false} stroke={`var(--color-${p.id})`} strokeWidth={2} isAnimationActive={animate} animationDuration={820} />
            ))
          : (<Line dataKey="value" type="monotone" dot={dot} stroke={multi ? "var(--foreground)" : "var(--color-value)"} strokeWidth={2} isAnimationActive={animate} animationDuration={820} />)}
        {overlays}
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
                <Change value={doneTotal} previous={prevTotal} goodDirection={goodDirection} />
              </span>
            )}
          </div>
        </div>
        {canCompare && !multi && (
          <Toggle size="sm" variant="outline" pressed={compareOn} onPressedChange={setCompareOn} className="data-pressed:bg-wash">
            Compare
          </Toggle>
        )}
      </div>
      <div ref={measure} className="min-w-0">
        <ChartContainer
          config={config}
          mono={mono}
          aria-label={summary}
          className={cn(
            "aspect-auto w-full [&_.recharts-surface:focus-visible]:rounded-xs [&_.recharts-surface:focus-visible]:shadow-focus",
            spark ? "h-24" : pinned ? "h-72" : ghost || multi ? "h-60" : "h-52"
          )}
        >
          {chart}
        </ChartContainer>
      </div>
      {brush && !spark && all.length > 2 && <RangeBrush data={all} range={range} onRangeChange={setPicked} />}
      {!spark && (open || pinned) && (
        <div className="flex flex-col gap-1.5 text-caption">
          {pinned && (
            <ol aria-label="Events" className="grid gap-x-4 gap-y-0.5 @lg/panel:grid-cols-2">
              {pins.map((pin) => (
                <li key={pin.at} className="min-w-0">
                  <button
                    type="button"
                    onPointerEnter={() => setActiveEvent(pin.at)}
                    onPointerLeave={() => setActiveEvent(null)}
                    onFocus={() => setActiveEvent(pin.at)}
                    onBlur={() => setActiveEvent(null)}
                    className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-baseline gap-2 rounded-xs px-1.5 py-1 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus motion-reduce:transition-none pointer-coarse:py-3.5"
                  >
                    <span className="min-w-[18px] shrink-0 rounded-full bg-wash-on px-1 text-center text-meta/[18px] font-medium tabular-nums">{pin.number}</span>
                    <span className="min-w-0 flex-1 text-pretty">{pin.titles.join(", ")}</span>
                    <span className="shrink-0 text-muted-foreground tabular-nums">{pin.at}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
          {open && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <span aria-hidden className="h-3 w-[18px] shrink-0 rounded-dot bg-[repeating-linear-gradient(135deg,color-mix(in_srgb,var(--foreground)_36%,var(--card))_0_2px,transparent_2px_4px)]" />
              {data[data.length - 1].label} is still counting{compare && prevTotal > 0 ? ", so the change leaves it out" : ""}
            </p>
          )}
        </div>
      )}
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

export { TrendChart }
export type { TrendChartProps, TrendPoint, TrendSeries, TrendEvent, TrendChartType }
