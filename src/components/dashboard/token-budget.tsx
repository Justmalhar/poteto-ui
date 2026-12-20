"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, Rectangle, ReferenceLine, XAxis, YAxis } from "recharts"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { NumberTicker } from "@/components/ai/number-ticker"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type BudgetPoint = { label: string; value: number }

type TokenBudgetProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  data: BudgetPoint[]
  limit: number
  /** What one bar is, singular and plural, for the summary. */
  noun?: [string, string]
  format?: Intl.NumberFormatOptions
  mono?: boolean
}

const HATCH = "repeating-linear-gradient(135deg, var(--destructive) 0 2px, color-mix(in srgb, var(--destructive) 22%, var(--card)) 2px 5px)"

function TokenBudget({
  title = "Token budget",
  data,
  limit,
  noun = ["run", "runs"],
  format = { notation: "compact", maximumFractionDigits: 2 },
  mono,
  ...props
}: TokenBudgetProps) {
  const animate = !useReducedMotion()
  const id = React.useId().replace(/:/g, "")
  const fmt = new Intl.NumberFormat("en-US", format)
  const axis = new Intl.NumberFormat("en-US", { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 })
  const rows = data.map((d) => ({ ...d, within: Math.min(d.value, limit), over: Math.max(0, d.value - limit) }))
  const overRows = rows.filter((r) => r.over > 0)
  const overTotal = overRows.reduce((s, r) => s + r.over, 0)
  const worst = overRows.reduce<(typeof rows)[number] | null>((w, r) => (!w || r.over > w.over ? r : w), null)
  const summary = `${overRows.length} of ${rows.length} ${noun[1]} over the ${fmt.format(limit)} limit${
    worst ? `, ${fmt.format(overTotal)} over in total, worst ${worst.label} at ${fmt.format(worst.value)}` : ""
  }.`
  const config = {
    within: { label: "Within budget", color: "var(--chart-1)" },
    over: { label: "Over budget", color: "var(--destructive)" },
  } satisfies ChartConfig

  return (
    <DashboardPanel title={title} {...props}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div>
          <p className="text-caption text-muted-foreground">Over budget</p>
          <p className="flex items-baseline gap-1.5">
            <NumberTicker value={overRows.length} className={cn("text-figure font-medium", overRows.length > 0 && "text-destructive")} />
            <span className="text-ui text-muted-foreground">
              of {rows.length} {noun[1]}
            </span>
          </p>
        </div>
        <p className="text-caption text-muted-foreground">
          {worst ? (
            <>
              <span className="font-medium text-foreground tabular-nums">{fmt.format(overTotal)}</span> over in total
            </>
          ) : (
            <>Every {noun[0]} within budget</>
          )}
        </p>
      </div>
      <ChartContainer config={config} mono={mono} aria-label={summary} className="aspect-auto h-56 w-full">
        <BarChart data={rows} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <defs>
            <pattern id={`${id}-hatch`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill="color-mix(in srgb, var(--destructive) 22%, var(--card))" />
              <rect width="2" height="5" fill="var(--color-over)" />
            </pattern>
          </defs>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={12} />
          <YAxis tickLine={false} axisLine={false} width={40} tickFormatter={(v: number) => axis.format(v)} />
          <ChartTooltip
            cursor={false}
            content={({ active, payload }) => {
              const r = payload?.[0]?.payload as (typeof rows)[number] | undefined
              if (!active || !r) return null
              return (
                <div className="grid min-w-40 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
                  <div className="font-medium">{r.label}</div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Used</span>
                    <span className="font-medium tabular-nums">{fmt.format(r.value)}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Limit</span>
                    <span className="tabular-nums">{fmt.format(limit)}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">{r.over ? "Over by" : "Left"}</span>
                    <span className={cn("font-medium tabular-nums", r.over ? "text-destructive" : "text-ok")}>
                      {fmt.format(r.over || limit - r.value)}
                    </span>
                  </div>
                </div>
              )
            }}
          />
          <Bar
            dataKey="within"
            stackId="budget"
            fill="var(--color-within)"
            isAnimationActive={animate}
            shape={(p: React.ComponentProps<typeof Rectangle> & { payload?: { over: number } }) => (
              <Rectangle {...p} radius={p.payload?.over ? 0 : [4, 4, 0, 0]} />
            )}
          />
          <Bar dataKey="over" stackId="budget" fill={`url(#${id}-hatch)`} radius={[4, 4, 0, 0]} isAnimationActive={animate} />
          <ReferenceLine
            y={limit}
            stroke="var(--foreground)"
            strokeDasharray="4 3"
            strokeWidth={1.5}
            ifOverflow="extendDomain"
          />
        </BarChart>
      </ChartContainer>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-caption text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2 rounded-dot bg-chart-1" />
          Within budget
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-dot" style={{ background: HATCH }} />
          Over budget
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="w-3 border-t-[1.5px] border-dashed border-foreground" />
          Limit {fmt.format(limit)}
        </span>
      </div>
    </DashboardPanel>
  )
}

export { TokenBudget }
export type { TokenBudgetProps, BudgetPoint }
