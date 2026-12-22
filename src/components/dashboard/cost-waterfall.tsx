"use client"

import * as React from "react"
import { Bar, BarChart, Cell, XAxis, YAxis, useChartWidth } from "recharts"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type RunStepKind = "llm" | "tool" | "agent"
type RunStep = { id: string; label: string; kind: RunStepKind; cost: number; tokens: number }
type CostWaterfallMeasure = "cost" | "tokens"

type CostWaterfallProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  steps: RunStep[]
  defaultMeasure?: CostWaterfallMeasure
  mono?: boolean
}

const MEASURES: Record<CostWaterfallMeasure, { label: string; options: Intl.NumberFormatOptions; axis: Intl.NumberFormatOptions }> = {
  cost: {
    label: "Cost",
    options: { style: "currency", currency: "USD", minimumFractionDigits: 3, maximumFractionDigits: 3 },
    axis: { style: "currency", currency: "USD", minimumFractionDigits: 3, maximumFractionDigits: 3 },
  },
  tokens: {
    label: "Tokens",
    options: { maximumFractionDigits: 0 },
    axis: { notation: "compact", maximumFractionDigits: 1 },
  },
}
const KINDS: Record<RunStepKind, string> = { llm: "LLM call", tool: "Tool", agent: "Sub-agent" }
const config = {
  llm: { label: "LLM calls", color: "var(--chart-1)" },
  agent: { label: "Sub-agents", color: "var(--chart-2)" },
  tool: { label: "Tools", color: "var(--chart-3)" },
  total: { label: "Total", color: "var(--foreground)" },
} satisfies ChartConfig
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 })
const ROW = 30

// Each step floats from the running total before it to the running total after it.
function cascade(sorted: RunStep[], measure: CostWaterfallMeasure) {
  const out: (RunStep & { value: number; span: [number, number]; running: number })[] = []
  let running = 0
  for (const s of sorted) {
    const start = running
    running += s[measure]
    out.push({ ...s, value: s[measure], span: [start, running], running })
  }
  return out
}

// Names take more room when the chart has it, so only a narrow chart shortens them.
function StepAxis({ rows }: { rows: { id: string; label: string; kind: RunStepKind | "total" }[] }) {
  const wide = (useChartWidth() ?? 0) >= 460
  const max = wide ? 27 : 17
  return (
    <YAxis
      yAxisId="label"
      type="category"
      dataKey="id"
      tickLine={false}
      axisLine={false}
      width={wide ? 172 : 112}
      tick={({ y, payload }) => {
        const row = rows.find((r) => r.id === payload.value)
        const label = row?.label ?? ""
        return (
          <text x={0} y={y} dy={4} className={row?.kind === "total" ? "fill-foreground! text-caption font-medium" : "fill-muted-foreground text-caption"}>
            <title>{label}</title>
            {label.length > max ? `${label.slice(0, max - 1).trimEnd()}\u2026` : label}
          </text>
        )
      }}
    />
  )
}

function CostWaterfall({ title = "Run cost", steps, defaultMeasure = "cost", mono, ...props }: CostWaterfallProps) {
  const [measure, setMeasure] = React.useState(defaultMeasure)
  const animate = !useReducedMotion()
  const m = MEASURES[measure]
  const fmt = new Intl.NumberFormat("en-US", m.options)
  const axis = new Intl.NumberFormat("en-US", m.axis)
  const total = steps.reduce((s, x) => s + x[measure], 0)
  const sorted = [...steps].sort((a, b) => b[measure] - a[measure])
  const rows = cascade(sorted, measure).map((r) => ({ ...r, share: total ? r.value / total : 0, end: axis.format(r.running) }))
  const totalRow = { id: "total", label: "Total", kind: "total" as const, value: total, span: [0, total] as [number, number], running: total, share: 1, end: axis.format(total) }
  const data = [...rows, totalRow]
  const top = rows.slice(0, 3).reduce((s, r) => s + r.share, 0)
  const summary = `${m.label} of ${steps.length} steps, costliest first, total ${fmt.format(total)}. ${rows
    .map((r) => `${r.label} ${percent.format(r.share)}`)
    .join(", ")}.`
  const height = data.length * ROW + 8

  return (
    <DashboardPanel title={title} {...props}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-caption text-muted-foreground">
            {steps.length} steps{rows.length > 3 && <>, top 3 are {percent.format(top)}</>}
          </p>
          <NumberTicker value={total} format={m.options} className="text-figure font-medium" />
        </div>
        <ToggleGroup aria-label="Measure" size="sm" value={[measure]} onValueChange={(next) => next[0] && setMeasure(next[0] as CostWaterfallMeasure)}>
          {(Object.keys(MEASURES) as CostWaterfallMeasure[]).map((k) => (
            <ToggleGroupItem key={k} value={k}>
              {MEASURES[k].label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <ChartContainer
        config={config}
        mono={mono}
        aria-label={summary}
        className="aspect-auto w-full"
        style={{ height: height + 32 }}
        initialDimension={{ width: 320, height: height + 32 }}
      >
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 0, top: 0, bottom: 0 }} barCategoryGap={6}>
          <XAxis type="number" hide domain={[0, total || 1]} />
          <StepAxis rows={data} />
          <YAxis
            yAxisId="running"
            orientation="right"
            type="category"
            dataKey="end"
            tickLine={false}
            axisLine={false}
            width={56}
            tick={({ x, y, payload, index }) => (
              <text x={Number(x) + 48} y={y} dy={4} textAnchor="end" className={cn("text-caption tabular-nums", index === rows.length ? "fill-foreground! font-medium" : "fill-muted-foreground")}>
                {payload.value}
              </text>
            )}
          />
          <ChartTooltip
            cursor={false}
            content={({ active, payload }) => {
              const r = payload?.[0]?.payload as (typeof data)[number] | undefined
              if (!active || !r) return null
              return (
                <div className="grid min-w-44 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
                  <div className="flex justify-between gap-3">
                    <span className="font-medium">{r.label}</span>
                    {r.kind !== "total" && <span className="text-muted-foreground">{KINDS[r.kind]}</span>}
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">{m.label}</span>
                    <span className="font-medium tabular-nums">{fmt.format(r.value)}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Share of run</span>
                    <span className="font-medium tabular-nums">{percent.format(r.share)}</span>
                  </div>
                  {r.kind !== "total" && (
                    <div className="flex justify-between gap-3">
                      <span className="text-muted-foreground">Running total</span>
                      <span className="tabular-nums">{fmt.format(r.running)}</span>
                    </div>
                  )}
                </div>
              )
            }}
          />
          <ChartLegend
            content={() => (
              <ChartLegendContent payload={(["llm", "agent", "tool"] as const).filter((k) => steps.some((x) => x.kind === k)).map((k) => ({ value: k, dataKey: k, color: config[k].color, type: "square" }))} />
            )}
          />
          <Bar yAxisId="label" dataKey="span" radius={4} minPointSize={2} maxBarSize={20} isAnimationActive={animate}>
            {data.map((d) => (
              <Cell key={d.id} fill={`var(--color-${d.kind})`} />
            ))}
          </Bar>
        </BarChart>
      </ChartContainer>
    </DashboardPanel>
  )
}

export { CostWaterfall }
export type { CostWaterfallProps, RunStep, RunStepKind, CostWaterfallMeasure }
