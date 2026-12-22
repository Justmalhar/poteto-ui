"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { Bar, BarChart, CartesianGrid, Rectangle, XAxis, YAxis, type BarShapeProps } from "recharts"
import { Badge } from "@/components/ui/badge"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { MetricValue, formatMetric, type MetricFormat } from "@/components/dashboard/stat-card"

/** A day of the month. Leave `value` null for days still to come. */
type MeteringDay = { label: string; value: number | null }

type MeteringChartProps = Omit<React.ComponentProps<"section">, "title"> & {
  data: MeteringDay[]
  title?: React.ReactNode
  description?: React.ReactNode
  format?: MetricFormat
  /** Index of today's bar. Defaults to the last day with a value. */
  today?: number
  /** Draw today's bar as still counting and show the Live badge. */
  live?: boolean
  /** Name of the measure in the tooltip. */
  unit?: string
}

function axisFormat(value: number, format: MetricFormat) {
  if (format === "currency") return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(value)
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value)
}

function MeteringChart({
  data,
  title = "Metered usage",
  description,
  format = "compact",
  today,
  live = true,
  unit = "Usage",
  ...props
}: MeteringChartProps) {
  const reduce = useReducedMotion()
  const id = React.useId().replace(/:/g, "")
  const counted = data.filter((d): d is MeteringDay & { value: number } => d.value !== null)
  const total = counted.reduce((sum, d) => sum + d.value, 0)
  const average = counted.length ? total / counted.length : 0
  const todayIndex = today ?? data.findLastIndex((d) => d.value !== null)
  const config = { value: { label: unit, color: "var(--chart-1)" } } satisfies ChartConfig
  const summary = `${unit} per day, ${data[0]?.label} to ${data.at(-1)?.label}: ${formatMetric(total, format)} so far, averaging ${formatMetric(average, format)} a day${live ? `, ${data[todayIndex]?.label} still counting` : ""}`

  const shape = (bar: BarShapeProps) =>
    live && bar.index === todayIndex ? (
      <Rectangle
        {...bar}
        x={bar.x + 0.5}
        y={bar.y + 0.5}
        width={Math.max(0, bar.width - 1)}
        height={Math.max(0, bar.height - 0.5)}
        fill={`url(#${id}-live)`}
        stroke="var(--color-value)"
        strokeWidth={1}
        className="animate-pulse motion-reduce:animate-none"
      />
    ) : (
      <Rectangle {...bar} fill="var(--color-value)" />
    )

  return (
    <DashboardPanel
      title={title}
      description={description}
      action={
        live ? (
          <Badge variant="ok" className="before:animate-pulse motion-reduce:before:animate-none">
            Live
          </Badge>
        ) : null
      }
      {...props}
    >
      <dl className="flex flex-wrap gap-x-8 gap-y-2">
        <div className="flex flex-col gap-0.5">
          <dt className="text-caption text-muted-foreground">{live ? "Total so far" : "Total"}</dt>
          <dd>
            <MetricValue value={total} format={format} className="text-heading font-medium" />
          </dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-caption text-muted-foreground">Daily average</dt>
          <dd>
            <MetricValue value={average} format={format} className="text-heading font-medium" />
          </dd>
        </div>
        {live && data[todayIndex]?.value != null && (
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption text-muted-foreground">Today</dt>
            <dd>
              <MetricValue value={data[todayIndex].value ?? 0} format={format} className="text-heading font-medium" />
            </dd>
          </div>
        )}
      </dl>
      <ChartContainer config={config} aria-label={summary} initialDimension={{ width: 560, height: 192 }} className="aspect-auto h-48 w-full">
        <BarChart data={data} margin={{ left: 0, right: 4, top: 8 }} barCategoryGap="18%">
          <defs>
            <pattern id={`${id}-live`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="6" height="6" fill="var(--color-value)" fillOpacity={0.25} />
              <rect width="3" height="6" fill="var(--color-value)" />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={16} />
          <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={(v: number) => axisFormat(v, format)} />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                labelFormatter={(_, payload) => {
                  const index = data.indexOf(payload?.[0]?.payload)
                  return `${data[index]?.label}${live && index === todayIndex ? ", so far" : ""}`
                }}
                formatter={(v) => (
                  <>
                    <span aria-hidden className="size-2 shrink-0 self-center rounded-dot bg-(--color-value)" />
                    <span className="text-muted-foreground">{unit}</span>
                    <span className="ml-auto pl-3 font-medium text-foreground tabular-nums">{formatMetric(Number(v), format)}</span>
                  </>
                )}
              />
            }
          />
          <Bar dataKey="value" radius={[3, 3, 0, 0]} shape={shape} isAnimationActive={!reduce} />
        </BarChart>
      </ChartContainer>
    </DashboardPanel>
  )
}

export { MeteringChart }
export type { MeteringChartProps, MeteringDay }
