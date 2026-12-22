"use client"

import * as React from "react"
import { Bar, BarChart, Cell, Rectangle, XAxis, YAxis } from "recharts"
import { useReducedMotion } from "motion/react"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type ModelUsageMeasure = "tokens" | "cost" | "requests"
type ModelUsageItem = { provider: string; model: string } & Record<ModelUsageMeasure, number>

type ModelUsageProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  data: ModelUsageItem[]
  defaultMeasure?: ModelUsageMeasure
  /** Provider draws one bar per provider stacked by its models; model draws one bar per model. */
  groupBy?: "provider" | "model"
  /** Bars past this many fold into Other. The palette has five hues. */
  maxBars?: number
  mono?: boolean
}

const MEASURES: Record<ModelUsageMeasure, { label: string; options: Intl.NumberFormatOptions }> = {
  tokens: { label: "Tokens", options: { notation: "compact", maximumFractionDigits: 1 } },
  cost: { label: "Cost", options: { style: "currency", currency: "USD", maximumFractionDigits: 0 } },
  requests: { label: "Requests", options: { notation: "compact", maximumFractionDigits: 1 } },
}
// Models inside one provider share its hue and step down in strength, biggest first.
const STRENGTH = [1, 0.62, 0.36, 0.2]
const MONO = [100, 76, 54, 36, 22].map((n) => `color-mix(in srgb, var(--foreground) ${n}%, var(--card))`)
const percent = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })

const colorOf = (g: Group, i: number, mono = false) => (g.key === "other" ? "color-mix(in srgb, var(--foreground) 16%, var(--card))" : mono ? MONO[i % 5] : `var(--chart-${(i % 5) + 1})`)

type Group = { key: string; name: string; total: number; parts: { name: string; value: number }[] }

function group(data: ModelUsageItem[], measure: ModelUsageMeasure, groupBy: "provider" | "model", maxBars: number) {
  const map = new Map<string, Group>()
  for (const item of data) {
    const name = item[groupBy]
    const g = map.get(name) ?? { key: "", name, total: 0, parts: [] }
    g.total += item[measure]
    g.parts.push({ name: item.model, value: item[measure] })
    map.set(name, g)
  }
  let groups = [...map.values()].sort((a, b) => b.total - a.total)
  if (groups.length > maxBars) {
    const rest = groups.slice(maxBars - 1)
    groups = [
      ...groups.slice(0, maxBars - 1),
      {
        key: "other",
        name: `Other (${rest.length})`,
        total: rest.reduce((s, g) => s + g.total, 0),
        parts: [{ name: rest.map((g) => g.name).join(", "), value: rest.reduce((s, g) => s + g.total, 0) }],
      },
    ]
  }
  // Keys are positional so they stay valid CSS custom property names whatever the labels hold.
  groups.forEach((g, i) => {
    g.key ||= `g${i}`
    g.parts.sort((a, b) => b.value - a.value)
  })
  return groups
}

function ModelUsage({
  title = "Model usage",
  data,
  defaultMeasure = "tokens",
  groupBy = "provider",
  maxBars = 5,
  mono,
  ...props
}: ModelUsageProps) {
  const [measure, setMeasure] = React.useState(defaultMeasure)
  const animate = !useReducedMotion()
  const m = MEASURES[measure]
  const fmt = new Intl.NumberFormat("en-US", m.options)
  const groups = group(data, measure, groupBy, maxBars)
  const grand = groups.reduce((s, g) => s + g.total, 0)
  const slots = Math.min(STRENGTH.length, Math.max(...groups.map((g) => g.parts.length), 1))
  const rows = groups.map((g) => ({
    ...g,
    ...Object.fromEntries(
      Array.from({ length: slots }, (_, i) => [
        `p${i}`,
        i === slots - 1 ? g.parts.slice(i).reduce((s, p) => s + p.value, 0) : (g.parts[i]?.value ?? 0),
      ])
    ),
  }))
  const config = Object.fromEntries(groups.map((g, i) => [g.key, { label: g.name, color: colorOf(g, i, mono) }])) satisfies ChartConfig
  const summary = `${m.label} by ${groupBy}, total ${fmt.format(grand)}. ${groups.map((g) => `${g.name} ${percent.format(grand ? g.total / grand : 0)}`).join(", ")}.`

  return (
    <DashboardPanel title={title} {...props}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-caption text-muted-foreground">Total {m.label.toLowerCase()}</p>
          <NumberTicker value={grand} format={m.options} className="text-figure font-medium" />
        </div>
        <ToggleGroup aria-label="Measure" size="sm" value={[measure]} onValueChange={(next) => next[0] && setMeasure(next[0] as ModelUsageMeasure)}>
          {(Object.keys(MEASURES) as ModelUsageMeasure[]).map((k) => (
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
        style={{ height: groups.length * 36 + 8 }}
        initialDimension={{ width: 320, height: groups.length * 36 + 8 }}
      >
        <BarChart data={rows} layout="vertical" margin={{ left: 0, right: 4, top: 4, bottom: 4 }} barCategoryGap={8}>
          <XAxis type="number" hide domain={[0, "dataMax"]} />
          <YAxis
            type="category"
            dataKey="name"
            tickLine={false}
            axisLine={false}
            width={112}
            tick={({ y, payload }) => {
              const name = String(payload.value)
              return (
                <text x={0} y={y} dy={4} className="fill-muted-foreground text-caption">
                  <title>{name}</title>
                  {name.length > 17 ? `${name.slice(0, 16).trimEnd()}\u2026` : name}
                </text>
              )
            }}
          />
          <ChartTooltip
            cursor={false}
            content={({ active, payload }) => {
              const g = payload?.[0]?.payload as Group | undefined
              if (!active || !g) return null
              return (
                <div className="grid min-w-44 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
                  <div className="flex justify-between gap-3 font-medium">
                    <span>{g.name}</span>
                    <span className="tabular-nums">{fmt.format(g.total)}</span>
                  </div>
                  {g.parts.map((p, i) => (
                    <div key={p.name} className="flex items-center gap-2">
                      <span
                        aria-hidden
                        className="size-2 shrink-0 rounded-dot"
                        style={{ background: `var(--color-${g.key})`, opacity: STRENGTH[Math.min(i, slots - 1)] }}
                      />
                      <span className="min-w-0 truncate text-muted-foreground">{p.name}</span>
                      <span className="ml-auto pl-3 tabular-nums">{fmt.format(p.value)}</span>
                    </div>
                  ))}
                </div>
              )
            }}
          />
          {Array.from({ length: slots }, (_, i) => (
            <Bar
              key={i}
              dataKey={`p${i}`}
              stackId="usage"
              minPointSize={i === 0 ? 4 : 0}
              stroke="var(--card)"
              strokeWidth={2}
              // Parts run biggest first, so the bar ends at the last part before an empty one.
              shape={(p: React.ComponentProps<typeof Rectangle> & { payload?: Record<string, number> }) => {
                const start = i === 0 ? 6 : 0
                const end = p.payload?.[`p${i + 1}`] ? 0 : 6
                return <Rectangle {...p} radius={[start, end, end, start]} />
              }}
              isAnimationActive={animate}
            >
              {rows.map((r) => (
                <Cell key={r.key} fill={`var(--color-${r.key})`} fillOpacity={STRENGTH[i]} />
              ))}
            </Bar>
          ))}
        </BarChart>
      </ChartContainer>
      <ul aria-label="Share" className="grid gap-x-6 gap-y-3 @md/panel:grid-cols-2">
        {groups.map((g, gi) => (
          <li key={g.key} className="min-w-0">
            <div className="flex items-center gap-2 text-ui">
              <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: colorOf(g, gi, mono) }} />
              <span className="min-w-0 flex-1 truncate font-medium">{g.name}</span>
              <span className="text-muted-foreground tabular-nums">{fmt.format(g.total)}</span>
              <span className="w-12 text-right font-medium tabular-nums">{percent.format(grand ? g.total / grand : 0)}</span>
            </div>
            {groupBy === "provider" && g.parts.length > 1 && (
              <ul className="mt-1 grid gap-0.5 pl-4 text-caption text-muted-foreground">
                {g.parts.map((p) => (
                  <li key={p.name} className="flex gap-2">
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    <span className="w-12 text-right tabular-nums">{percent.format(grand ? p.value / grand : 0)}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </DashboardPanel>
  )
}

export { ModelUsage }
export type { ModelUsageProps, ModelUsageItem, ModelUsageMeasure }
