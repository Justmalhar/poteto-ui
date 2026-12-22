"use client"

import * as React from "react"
import { Bar, BarChart, Rectangle, XAxis, YAxis } from "recharts"
import { StarIcon, ThumbsUpIcon } from "lucide-react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartLegend, ChartTooltip, type ChartConfig } from "@/components/ui/chart"
import { NumberTicker } from "@/components/ai/number-ticker"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type RatingScale = "stars" | "thumbs"

/** One bar: counts per rating, lowest first (five for stars, two for thumbs). */
type RatingRow = { label: string; counts: number[] }

const LEVELS: Record<RatingScale, { key: string; label: string; short: string; color: string; ink: string }[]> = {
  stars: [
    { key: "s1", label: "1 star", short: "1", color: "var(--destructive)", ink: "color-mix(in srgb, var(--foreground) 16%, var(--card))" },
    { key: "s2", label: "2 stars", short: "2", color: "var(--pt-ember)", ink: "color-mix(in srgb, var(--foreground) 30%, var(--card))" },
    { key: "s3", label: "3 stars", short: "3", color: "var(--pt-warn)", ink: "color-mix(in srgb, var(--foreground) 48%, var(--card))" },
    { key: "s4", label: "4 stars", short: "4", color: "color-mix(in srgb, var(--pt-ok) 55%, var(--card))", ink: "color-mix(in srgb, var(--foreground) 72%, var(--card))" },
    { key: "s5", label: "5 stars", short: "5", color: "var(--pt-ok)", ink: "var(--foreground)" },
  ],
  thumbs: [
    { key: "down", label: "Thumbs down", short: "Down", color: "var(--destructive)", ink: "color-mix(in srgb, var(--foreground) 30%, var(--card))" },
    { key: "up", label: "Thumbs up", short: "Up", color: "var(--pt-ok)", ink: "var(--foreground)" },
  ],
}

const num = new Intl.NumberFormat("en-US")
const pct = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
const one = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

/** Average stars, or the share of thumbs up, for one set of counts. */
function score(counts: number[], scale: RatingScale) {
  const total = sum(counts)
  if (!total) return 0
  return scale === "thumbs" ? (counts[1] ?? 0) / total : sum(counts.map((c, i) => c * (i + 1))) / total
}

const formatScore = (v: number, scale: RatingScale) => (scale === "thumbs" ? `${pct.format(v)} up` : `${one.format(v)} of 5`)

type RatingDistributionProps = Omit<DashboardPanelProps, "title" | "children"> & {
  rows: RatingRow[]
  scale?: RatingScale
  title?: React.ReactNode
  /** Adds an "All" bar on top when there is more than one row. */
  showTotal?: boolean
  /** Ink strengths instead of the red to green ramp. */
  mono?: boolean
}

function RatingDistribution({ rows, scale = "stars", title = "Ratings", showTotal = true, mono = false, description, ...props }: RatingDistributionProps) {
  const animate = !useReducedMotion()
  const levels = LEVELS[scale]
  const totals = levels.map((_, i) => sum(rows.map((r) => r.counts[i] ?? 0)))
  const total = sum(totals)
  const overall = score(totals, scale)
  const bars = showTotal && rows.length > 1 ? [{ label: "All", counts: totals }, ...rows] : rows
  const positive = scale === "thumbs" ? overall : (totals[3] + totals[4]) / (total || 1)

  // Bars carry shares so every row spans the full width; counts ride along for the tooltip.
  const data = bars.map((r) => {
    const n = sum(r.counts)
    const row: Record<string, string | number> = { label: r.label, n }
    levels.forEach((l, i) => {
      row[l.key] = n ? ((r.counts[i] ?? 0) / n) * 100 : 0
      row[`${l.key}_n`] = r.counts[i] ?? 0
    })
    return row
  })

  const config = Object.fromEntries(levels.map((l) => [l.key, { label: l.label, color: mono ? l.ink : l.color }])) satisfies ChartConfig
  const summary = [
    `${num.format(total)} ratings, ${scale === "thumbs" ? `${pct.format(overall)} thumbs up` : `average ${one.format(overall)} of 5 stars`}.`,
    levels.map((l, i) => `${l.label} ${pct.format(total ? totals[i] / total : 0)}`).join(", ") + ".",
    rows.length > 1 ? rows.map((r) => `${r.label} ${formatScore(score(r.counts, scale), scale)}`).join(", ") + "." : "",
  ].join(" ")
  const Icon = scale === "thumbs" ? ThumbsUpIcon : StarIcon
  const height = bars.length === 1 ? 68 : bars.length * 34 + 48

  return (
    <DashboardPanel title={title} description={description ?? `${num.format(total)} ratings`} {...props}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="flex items-baseline gap-2">
          <NumberTicker
            value={overall}
            format={scale === "thumbs" ? { style: "percent", maximumFractionDigits: 0 } : { minimumFractionDigits: 1, maximumFractionDigits: 1 }}
            className="text-figure font-medium"
          />
          <span className="flex items-center gap-1 text-ui text-muted-foreground">
            <Icon aria-hidden className={cn("size-3.5", !mono && "fill-current", !mono && (scale === "thumbs" ? "text-ok" : "text-warn"))} />
            {scale === "thumbs" ? "thumbs up" : "average of 5"}
          </span>
        </div>
        {scale === "stars" && <p className="text-caption text-muted-foreground tabular-nums">{pct.format(positive)} gave 4 or 5 stars</p>}
      </div>
      <ChartContainer
        config={config}
        aria-label={summary}
        className="aspect-auto w-full"
        style={{ height }}
        initialDimension={{ width: 480, height }}
      >
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 0, top: 0, bottom: 0 }} barCategoryGap={7}>
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            dataKey="label"
            tickLine={false}
            axisLine={false}
            width={bars.length > 1 ? 72 : 0}
            hide={bars.length === 1}
            tick={({ y, payload }) => (
              <text x={0} y={y} dy={4} className="fill-muted-foreground text-caption">
                {payload.value}
              </text>
            )}
          />
          <ChartTooltip
            cursor={false}
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as Record<string, number | string> | undefined
              if (!active || !row) return null
              return (
                <div className="grid min-w-44 gap-1.5 rounded-sm bg-popover px-2.5 py-2 text-caption text-popover-foreground shadow-float">
                  <div className="flex justify-between gap-3 font-medium">
                    <span>{row.label}</span>
                    <span className="text-muted-foreground tabular-nums">{num.format(Number(row.n))}</span>
                  </div>
                  {[...levels].reverse().map((l) => (
                    <div key={l.key} className="flex items-center gap-2">
                      <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: `var(--color-${l.key})` }} />
                      <span className="text-muted-foreground">{l.label}</span>
                      <span className="ml-auto font-medium tabular-nums">{pct.format(Number(row[l.key]) / 100)}</span>
                    </div>
                  ))}
                </div>
              )
            }}
          />
          <ChartLegend
            verticalAlign="bottom"
            content={() => (
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 pt-3">
                {levels.map((l, i) => (
                  <span key={l.key} data-legend-key={l.key} className="flex cursor-default items-center gap-1.5 text-caption">
                    <span aria-hidden className="size-2 rounded-dot" style={{ background: `var(--color-${l.key})` }} />
                    <span className="flex items-center gap-0.5 text-muted-foreground">
                      {l.short}
                      {scale === "stars" && <StarIcon aria-hidden className="size-2.5" />}
                    </span>
                    <span className="font-medium tabular-nums">{pct.format(total ? totals[i] / total : 0)}</span>
                  </span>
                ))}
              </div>
            )}
          />
          {levels.map((l, i) => (
            <Bar
              key={l.key}
              dataKey={l.key}
              stackId="r"
              fill={`var(--color-${l.key})`}
              stroke="var(--card)"
              strokeWidth={2}
              // The card stroke that cuts the gaps would hide a BarStack clip, so the outermost level with ratings rounds itself.
              shape={(p: React.ComponentProps<typeof Rectangle> & { payload?: Record<string, number> }) => {
                const empty = (rest: typeof levels) => rest.every((x) => !p.payload?.[x.key])
                const start = empty(levels.slice(0, i)) ? 4 : 0
                const end = empty(levels.slice(i + 1)) ? 4 : 0
                return <Rectangle {...p} radius={[start, end, end, start]} />
              }}
              isAnimationActive={animate}
            />
          ))}
        </BarChart>
      </ChartContainer>
      <div className="sr-only">
        <table>
          <caption>Ratings by {bars.length > 1 ? "group" : "level"}</caption>
          <thead>
            <tr>
              <th scope="col">Group</th>
              {levels.map((l) => (
                <th key={l.key} scope="col">
                  {l.label}
                </th>
              ))}
              <th scope="col">Score</th>
            </tr>
          </thead>
          <tbody>
            {bars.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {levels.map((l, i) => (
                  <td key={l.key}>{num.format(r.counts[i] ?? 0)}</td>
                ))}
                <td>{formatScore(score(r.counts, scale), scale)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardPanel>
  )
}

export { RatingDistribution, score as ratingScore }
export type { RatingDistributionProps, RatingRow, RatingScale }
