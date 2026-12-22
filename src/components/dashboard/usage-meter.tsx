"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { Sparkline } from "@/components/dashboard/stat-card-sparkline"
import { MetricValue, formatMetric, type MetricFormat } from "@/components/dashboard/stat-card"

type UsageCategory = { id: string; label: string; value: number }

type UsageMeterProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  /** Plan name shown under the title. */
  plan?: string
  categories: UsageCategory[]
  limit: number
  format?: Extract<MetricFormat, "number" | "compact" | "currency">
  /** Daily totals for the current cycle, oldest first. */
  daily?: number[]
  /** When the meter resets, as display text such as "Jan 1". */
  resetsOn?: string
  /** Share of the limit at which the meter turns amber. */
  warnAt?: number
  /** Swap the chart hues for ink strengths. */
  mono?: boolean
}

const pct = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
const MONO = [100, 76, 54, 36, 22].map((n) => `color-mix(in srgb, var(--foreground) ${n}%, var(--card))`)

function usageStatus(share: number, warnAt: number) {
  if (share >= 1) return "over" as const
  if (share >= warnAt) return "warn" as const
  return "ok" as const
}

function UsageMeter({
  title = "Usage",
  plan,
  categories,
  limit,
  format = "number",
  daily,
  resetsOn,
  warnAt = 0.8,
  mono = false,
  ...props
}: UsageMeterProps) {
  const used = categories.reduce((sum, c) => sum + c.value, 0)
  const share = limit > 0 ? used / limit : 0
  const status = usageStatus(share, warnAt)
  // Past the limit the bar is full, so segments split the whole bar instead of the limit.
  const scale = Math.max(used, limit) || 1
  const color = (i: number) => (mono ? MONO[i % 5] : `var(--chart-${(i % 5) + 1})`)
  const valueText = `${pct.format(share)} used, ${formatMetric(used, format)} of ${formatMetric(limit, format)}`

  return (
    <DashboardPanel
      title={title}
      description={plan}
      action={
        status === "over" ? (
          <Badge variant="destructive">Over limit</Badge>
        ) : status === "warn" ? (
          <Badge variant="warn">Near limit</Badge>
        ) : null
      }
      {...props}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="flex min-w-0 items-baseline gap-1.5">
          <MetricValue value={used} format={format} className="text-heading font-medium @md/panel:text-figure" />
          <span className="truncate text-ui text-muted-foreground">of {formatMetric(limit, format)}</span>
        </p>
        <p className="text-ui text-muted-foreground">
          <span
            className={cn(
              "font-medium tabular-nums text-foreground",
              status === "warn" && "text-warn",
              status === "over" && "text-destructive",
            )}
          >
            {pct.format(share)}
          </span>{" "}
          used
          {resetsOn && <>, resets {resetsOn}</>}
        </p>
      </div>

      <div
        role="meter"
        aria-label={typeof title === "string" ? title : "Usage"}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={valueText}
        className={cn(
          "relative h-2.5 w-full rounded-full bg-track",
          status === "over" && "shadow-[0_0_0_1.5px_var(--destructive)]",
        )}
      >
        <div
          className="flex h-full gap-0.5 overflow-hidden rounded-full transition-[width] duration-[820ms] ease-fold motion-reduce:transition-none"
          style={{ width: `${(used / scale) * 100}%` }}
        >
          {categories.map(
            (c, i) =>
              c.value > 0 && (
                <span
                  key={c.id}
                  className="h-full basis-0 transition-[flex-grow] duration-[820ms] ease-fold motion-reduce:transition-none"
                  style={{ flexGrow: c.value, background: color(i) }}
                />
              ),
          )}
        </div>
        {status === "ok" && (
          <span aria-hidden className="absolute inset-y-0 w-0.5 bg-card" style={{ left: `${warnAt * 100}%` }} />
        )}
      </div>

      <ul className="grid grid-cols-1 gap-x-6 gap-y-2 @xl/panel:grid-cols-2">
        {categories.map((c, i) => (
          <li key={c.id} className="flex min-w-0 items-center gap-2 text-ui">
            <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: color(i) }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{c.label}</span>
            <span className="tabular-nums">{formatMetric(c.value, format)}</span>
            <span className="w-9 text-right text-caption text-muted-foreground tabular-nums">{pct.format(used ? c.value / used : 0)}</span>
          </li>
        ))}
      </ul>

      {daily && daily.length > 1 && (
        <div className="flex flex-col gap-1.5 pt-1 shadow-[inset_0_1px_0_var(--border)]">
          <div className="flex items-center justify-between pt-2 text-caption text-muted-foreground">
            <span>Daily usage</span>
            <span className="tabular-nums">
              {formatMetric(daily.at(-1) ?? 0, format)} today
            </span>
          </div>
          <Sparkline series={daily} color={mono ? "var(--foreground)" : "var(--chart-1)"} className="h-10" />
        </div>
      )}
    </DashboardPanel>
  )
}

export { UsageMeter, usageStatus }
export type { UsageMeterProps, UsageCategory }
