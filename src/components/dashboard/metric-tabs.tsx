"use client"

import * as React from "react"
import { ChartAreaIcon, ChartColumnIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { Area, Bar, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toggle } from "@/components/ui/toggle"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { MetricValue, StatDelta, formatMetric, type MetricFormat } from "@/components/dashboard/stat-card"

type MetricPoint = { label: string; value: number; previous?: number }

type MetricTab = {
  id: string
  label: string
  /** The headline on the tab, usually the period total or average. */
  value: number
  format?: MetricFormat
  /** Change against the previous period, as a fraction. */
  delta?: number
  lowerIsBetter?: boolean
  points: MetricPoint[]
}

type MetricChart = "area" | "bar"

type MetricTabsProps = Omit<React.ComponentProps<"section">, "title" | "onChange"> & {
  metrics: MetricTab[]
  title?: React.ReactNode
  description?: React.ReactNode
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  defaultChart?: MetricChart
  /** Draw the previous period as a dashed line on first render. */
  defaultCompare?: boolean
}

const PREVIOUS = "color-mix(in srgb, var(--foreground) 36%, var(--card))"

function axisFormat(value: number, format: MetricFormat) {
  if (format === "currency") return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(value)
  if (format === "percent") return new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 }).format(value)
  if (format === "number" || format === "compact" || format === "score") return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value)
  return formatMetric(value, format)
}

function MetricTabChart({ metric, chart, compare }: { metric: MetricTab; chart: MetricChart; compare: boolean }) {
  const reduce = useReducedMotion()
  const id = React.useId().replace(/:/g, "")
  const format = metric.format ?? "number"
  // Ink 36% drowns on a filled bar, so the dashed line takes full ink there.
  const previous = chart === "bar" ? "var(--foreground)" : PREVIOUS
  const config = {
    value: { label: metric.label, color: "var(--chart-1)" },
    previous: { label: "Previous period", color: previous },
  } satisfies ChartConfig
  const first = metric.points[0]?.label
  const last = metric.points.at(-1)?.label
  const peak = Math.max(0, ...metric.points.map((p) => p.value))
  const summary = `${metric.label} by day from ${first} to ${last}, peaking at ${formatMetric(peak, format)}${compare ? ", with the previous period dashed" : ""}`

  return (
    <ChartContainer config={config} aria-label={summary} initialDimension={{ width: 560, height: 224 }} className="aspect-auto h-56 w-full">
      <ComposedChart data={metric.points} margin={{ left: 0, right: 4, top: 8 }}>
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.32} />
            <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0.04} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={24} />
        <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => axisFormat(v, format)} />
        <ChartTooltip
          cursor={chart === "area"}
          content={
            <ChartTooltipContent
              formatter={(v, name) => (
                <>
                  <span
                    aria-hidden
                    className="size-2 shrink-0 self-center rounded-dot"
                    style={{ background: name === "previous" ? previous : "var(--chart-1)" }}
                  />
                  <span className="text-muted-foreground">{name === "previous" ? "Previous period" : metric.label}</span>
                  <span className="ml-auto pl-3 font-medium text-foreground tabular-nums">{formatMetric(Number(v), format)}</span>
                </>
              )}
            />
          }
        />
        {chart === "area" ? (
          <Area
            dataKey="value"
            type="monotone"
            stroke="var(--color-value)"
            strokeWidth={1.5}
            fill={`url(#${id}-fill)`}
            isAnimationActive={!reduce}
            animationDuration={820}
          />
        ) : (
          <Bar dataKey="value" fill="var(--color-value)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={!reduce} />
        )}
        {compare && (
          <Line
            dataKey="previous"
            type="monotone"
            stroke="var(--color-previous)"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            dot={false}
            activeDot={false}
            isAnimationActive={!reduce}
            animationDuration={820}
          />
        )}
      </ComposedChart>
    </ChartContainer>
  )
}

function MetricTabs({
  metrics,
  title = "Overview",
  description,
  value,
  defaultValue,
  onValueChange,
  defaultChart = "area",
  defaultCompare = false,
  ...props
}: MetricTabsProps) {
  const [ownActive, setOwnActive] = React.useState(defaultValue ?? metrics[0]?.id)
  const active = value ?? (metrics.some((metric) => metric.id === ownActive) ? ownActive : metrics[0]?.id)
  const [chart, setChart] = React.useState<MetricChart>(defaultChart)
  const [compare, setCompare] = React.useState(defaultCompare)
  const canCompare = metrics.some((m) => m.points.some((p) => p.previous !== undefined))

  return (
    <DashboardPanel
      title={title}
      description={description}
      action={
        <>
          {canCompare && (
            <Toggle variant="outline" size="sm" pressed={compare} onPressedChange={setCompare}>
              Compare
            </Toggle>
          )}
          <ToggleGroup aria-label="Chart type" value={[chart]} onValueChange={(next) => next[0] && setChart(next[0] as MetricChart)}>
            <ToggleGroupItem value="area" size="sm" aria-label="Area chart">
              <ChartAreaIcon aria-hidden />
            </ToggleGroupItem>
            <ToggleGroupItem value="bar" size="sm" aria-label="Bar chart">
              <ChartColumnIcon aria-hidden />
            </ToggleGroupItem>
          </ToggleGroup>
        </>
      }
      {...props}
    >
      <Tabs
        value={active ?? null}
        onValueChange={(next) => {
          setOwnActive(next as string)
          onValueChange?.(next as string)
        }}
        className="gap-3"
      >
        <TabsList
          variant="line"
          activateOnFocus
          aria-label="Metric"
          className="no-scrollbar w-full justify-start gap-0 overflow-x-auto shadow-[inset_0_-1px_0_var(--border)] data-[orientation=horizontal]:h-auto data-[orientation=horizontal]:px-0"
        >
          {metrics.map((m) => (
            <TabsTrigger
              key={m.id}
              value={m.id}
              className="min-w-32 flex-1 flex-col items-start justify-start gap-1 py-2.5 text-left focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] group-data-[variant=line]/tabs-list:px-3 group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:h-auto"
            >
              <span className="text-caption text-muted-foreground">{m.label}</span>
              <MetricValue value={m.value} format={m.format} className="text-title font-medium" />
              {m.delta !== undefined && <StatDelta delta={m.delta} lowerIsBetter={m.lowerIsBetter} />}
            </TabsTrigger>
          ))}
        </TabsList>
        {metrics.map((m) => (
          <TabsContent key={m.id} value={m.id} className="focus-visible:shadow-none">
            <MetricTabChart metric={m} chart={chart} compare={compare && canCompare} />
          </TabsContent>
        ))}
      </Tabs>
    </DashboardPanel>
  )
}

export { MetricTabs }
export type { MetricTabsProps, MetricTab, MetricPoint, MetricChart }
