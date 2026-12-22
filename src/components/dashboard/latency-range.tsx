"use client"

import * as React from "react"
import { Bar, CartesianGrid, Cell, ComposedChart, ReferenceLine, Scatter, XAxis, YAxis } from "recharts"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { NumberTicker } from "@/components/ai/number-ticker"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type LatencyHour = { label: string; p50: number; p95: number; p99?: number }

type LatencyRangeProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  /** One entry per hour, oldest first. The last one is the latest hour. */
  data: LatencyHour[]
  /** Target for p95, in milliseconds. */
  target: number
  mono?: boolean
}

const MS = { style: "unit", unit: "millisecond", unitDisplay: "narrow", maximumFractionDigits: 0 } as const
const SECONDS = { style: "unit", unit: "second", unitDisplay: "narrow", maximumFractionDigits: 2 } as const
const msFormat = new Intl.NumberFormat("en-US", MS)
const sFormat = new Intl.NumberFormat("en-US", SECONDS)
const ms = (v: number) => (v < 1000 ? msFormat.format(v) : sFormat.format(v / 1000))
// One unit per axis: a scale that reaches a second reads in seconds from the first tick.
const axisFormat = (v: number, seconds: boolean) => (v === 0 ? "0" : seconds ? sFormat.format(v / 1000) : msFormat.format(v))

function LatencyRange({ title = "Latency", data, target, mono, ...props }: LatencyRangeProps) {
  const animate = !useReducedMotion()
  const rows = data.map((d) => ({ ...d, range: [d.p50, d.p95] as [number, number], over: d.p95 > target }))
  const latest = rows[rows.length - 1]
  const seconds = Math.max(target, ...rows.map((r) => r.p99 ?? r.p95)) >= 1000
  const swatch = mono ? "bg-foreground" : "bg-chart-1"
  const overCount = rows.filter((r) => r.over).length
  const summary = `p50 to p95 latency for ${rows.length} hours against a ${ms(target)} p95 target. ${overCount} hours above target.${
    latest ? ` Latest hour ${latest.label}: p50 ${ms(latest.p50)}, p95 ${ms(latest.p95)}${latest.p99 ? `, p99 ${ms(latest.p99)}` : ""}.` : ""
  }`
  const config = {
    range: { label: "p50 to p95", color: "var(--chart-1)" },
    over: { label: "Above target", color: "var(--destructive)" },
    p99: { label: "p99", color: "color-mix(in srgb, var(--foreground) 64%, var(--card))" },
  } satisfies ChartConfig

  return (
    <DashboardPanel title={title} {...props}>
      <div className="flex flex-wrap items-baseline-last justify-between gap-x-6 gap-y-2">
        {latest && (
          <div>
            <p className="text-caption text-muted-foreground">p95 at {latest.label}</p>
            <NumberTicker
              value={latest.p95 < 1000 ? latest.p95 : latest.p95 / 1000}
              format={latest.p95 < 1000 ? MS : SECONDS}
              className={cn("text-figure font-medium", latest.over && "text-destructive")}
            />
          </div>
        )}
        <dl className="flex gap-4 text-caption">
          {latest && (
            <div>
              <dt className="text-muted-foreground">p50</dt>
              <dd className="font-medium tabular-nums">{ms(latest.p50)}</dd>
            </div>
          )}
          {latest?.p99 != null && (
            <div>
              <dt className="text-muted-foreground">p99</dt>
              <dd className="font-medium tabular-nums">{ms(latest.p99)}</dd>
            </div>
          )}
          <div>
            <dt className="text-muted-foreground">Above target</dt>
            <dd className={cn("font-medium tabular-nums", overCount > 0 && "text-destructive")}>
              {overCount} of {rows.length} hours
            </dd>
          </div>
        </dl>
      </div>
      <ChartContainer config={config} mono={mono} aria-label={summary} className="aspect-auto h-56 w-full">
        <ComposedChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={20} />
          <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={(v: number) => axisFormat(v, seconds)} />
          <ChartTooltip
            cursor={false}
            content={({ active, payload }) => {
              const r = payload?.[0]?.payload as (typeof rows)[number] | undefined
              if (!active || !r) return null
              return (
                <div className="grid min-w-36 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
                  <div className="flex justify-between gap-3 font-medium">
                    <span>{r.label}</span>
                    {r === latest && <span className="text-muted-foreground">Latest</span>}
                  </div>
                  {(
                    [
                      ["p50", r.p50],
                      ["p95", r.p95],
                      ["p99", r.p99],
                    ] as const
                  ).map(
                    ([k, v]) =>
                      v != null && (
                        <div key={k} className="flex justify-between gap-3">
                          <span className="text-muted-foreground">{k}</span>
                          <span className={cn("font-medium tabular-nums", k === "p95" && r.over && "text-destructive")}>{ms(v)}</span>
                        </div>
                      )
                  )}
                  <div className={cn("pt-0.5", r.over ? "text-destructive" : "text-ok")}>
                    {r.over ? `${ms(r.p95 - target)} above target` : `${ms(target - r.p95)} under target`}
                  </div>
                </div>
              )
            }}
          />
          <ReferenceLine y={target} stroke="var(--foreground)" strokeDasharray="4 3" strokeWidth={1.5} ifOverflow="extendDomain" />
          <Bar dataKey="range" radius={4} isAnimationActive={animate}>
            {rows.map((r) => (
              <Cell
                key={r.label}
                fill={r.over ? "var(--color-over)" : "var(--color-range)"}
                fillOpacity={r === latest ? 1 : 0.5}
                stroke={r === latest ? "var(--foreground)" : undefined}
                strokeWidth={r === latest ? 1.5 : 0}
              />
            ))}
          </Bar>
          <Scatter
            dataKey="p99"
            fill="var(--color-p99)"
            isAnimationActive={animate}
            shape={(p: { cx?: number; cy?: number }) => <circle cx={p.cx} cy={p.cy} r={3} fill="var(--color-p99)" />}
          />
        </ComposedChart>
      </ChartContainer>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-caption text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className={cn("h-3 w-1.5 rounded-dot opacity-50", swatch)} />
          p50 to p95
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="h-3 w-1.5 rounded-dot bg-destructive opacity-50" />
          Above target
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className={cn("h-3 w-1.5 rounded-dot shadow-[0_0_0_1.5px_var(--foreground)]", latest?.over ? "bg-destructive" : swatch)} />
          Latest hour
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-1.5 rounded-full bg-ink-64" />
          p99
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="w-3 border-t-[1.5px] border-dashed border-foreground" />
          Target {ms(target)}
        </span>
      </div>
    </DashboardPanel>
  )
}

export { LatencyRange }
export type { LatencyRangeProps, LatencyHour }
