"use client"

import * as React from "react"
import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Sparkline } from "@/components/dashboard/stat-card-sparkline"

/** `duration` takes milliseconds and switches to seconds at one second. `ms` and `seconds` pin the unit. */
type MetricFormat = "number" | "compact" | "currency" | "percent" | "duration" | "ms" | "seconds" | "minutes" | "hours" | "score"

const FORMATS: Record<Exclude<MetricFormat, "duration">, { format: Intl.NumberFormatOptions; suffix?: string }> = {
  number: { format: { maximumFractionDigits: 0 } },
  compact: { format: { notation: "compact", maximumFractionDigits: 1 } },
  currency: { format: { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 } },
  percent: { format: { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 } },
  ms: { format: { maximumFractionDigits: 0 }, suffix: "ms" },
  seconds: { format: { minimumFractionDigits: 1, maximumFractionDigits: 1 }, suffix: "s" },
  minutes: { format: { minimumFractionDigits: 1, maximumFractionDigits: 1 }, suffix: " min" },
  hours: { format: { maximumFractionDigits: 1 }, suffix: "h" },
  score: { format: { minimumFractionDigits: 2, maximumFractionDigits: 2 } },
}

/** The number to roll, its Intl options and a unit suffix drawn smaller beside it. */
function metricSpec(value: number, format: MetricFormat) {
  // Duration is milliseconds. Each step hands over where the smaller unit would round up to the next
  // (999.5ms reads "1,000ms", 59.95s reads "60.0s"), so it never prints a full unit of the smaller one.
  if (format === "duration") {
    if (value < 999.5) return { value, ...FORMATS.ms }
    if (value < 59_950) return { value: value / 1000, ...FORMATS.seconds }
    if (value < 3_597_000) return { value: value / 60_000, ...FORMATS.minutes }
    return { value: value / 3_600_000, ...FORMATS.hours }
  }
  return { value, ...FORMATS[format] }
}

function formatMetric(value: number, format: MetricFormat = "number") {
  const spec = metricSpec(value, format)
  return new Intl.NumberFormat("en-US", spec.format).format(spec.value) + (spec.suffix ?? "")
}

function MetricValue({ value, format = "number", className }: { value: number; format?: MetricFormat; className?: string }) {
  const spec = metricSpec(value, format)
  return (
    <span className={cn("inline-flex items-baseline gap-0.5", className)}>
      <NumberTicker value={spec.value} format={spec.format} />
      {spec.suffix && <span className="text-[length:max(0.55em,11px)] leading-none text-muted-foreground">{spec.suffix}</span>}
    </span>
  )
}

/** Whether a change is good news: up is good unless lower is better, and no change is neutral. */
function deltaTone(delta: number, lowerIsBetter = false) {
  if (delta === 0) return "flat" as const
  return delta > 0 !== lowerIsBetter ? ("good" as const) : ("bad" as const)
}

const deltaPct = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })

type StatDeltaProps = React.ComponentProps<"span"> & {
  /** Change against the previous period, as a fraction. */
  delta: number
  lowerIsBetter?: boolean
  /** Shown after the figure when there is room. */
  label?: string
}

function StatDelta({ delta, lowerIsBetter = false, label, className, ...props }: StatDeltaProps) {
  const tone = deltaTone(delta, lowerIsBetter)
  const Arrow = delta > 0 ? ArrowUpRightIcon : delta < 0 ? ArrowDownRightIcon : MinusIcon
  return (
    <span data-slot="stat-delta" data-tone={tone} className={cn("flex min-w-0 items-center gap-1 text-caption text-muted-foreground", className)} {...props}>
      <Arrow
        aria-hidden
        className={cn("-ml-0.5 size-3.5 shrink-0", tone === "good" && "text-ok", tone === "bad" && "text-destructive", tone === "flat" && "text-ink-3")}
      />
      <span className="text-foreground tabular-nums">{deltaPct.format(Math.abs(delta))}</span>
      {label && <span data-slot="stat-delta-label" className="min-w-0 truncate">{label}</span>}
      <span className="sr-only">{tone === "good" ? "(better)" : tone === "bad" ? "(worse)" : "(no change)"}</span>
    </span>
  )
}

type StatCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  label: string
  value: number
  format?: MetricFormat
  /** Change against the previous period, as a fraction. Omit to hide the delta row. */
  delta?: number
  lowerIsBetter?: boolean
  deltaLabel?: string
  /** Values to draw as a trend under the figure. */
  series?: readonly number[]
  /** Swap the figure for a skeleton in the same shape. */
  loading?: boolean
  /** An icon or badge on the label row. */
  action?: React.ReactNode
}

function StatCard({
  label,
  value,
  format = "number",
  delta,
  lowerIsBetter = false,
  deltaLabel = "vs previous",
  series,
  loading = false,
  action,
  className,
  ...props
}: StatCardProps) {
  // Past about 12 characters the figure outgrows a quarter-width card, so it steps down a size.
  const long = formatMetric(value, format).length > 12
  return (
    <div
      data-slot="stat-card"
      aria-busy={loading || undefined}
      className={cn("@container/stat flex min-w-0 flex-col gap-2 rounded-lg bg-card p-4 @max-[11rem]/stat:[&_[data-slot=stat-delta-label]]:hidden", className)}
      {...props}
    >
      <div className="flex min-h-5.5 items-center justify-between gap-2">
        <span className="truncate text-caption text-muted-foreground">{label}</span>
        {action}
      </div>
      {loading ? (
        <>
          <Skeleton className="h-7 w-24 rounded-xs @[13rem]/stat:h-8" />
          {delta !== undefined && <Skeleton className="h-4 w-20 rounded-xs" />}
          {series && <Skeleton className="h-8 w-full rounded-xs" />}
          <span className="sr-only">Loading {label}</span>
        </>
      ) : (
        <>
          <MetricValue value={value} format={format} className={cn("font-medium", long ? "text-heading @[18rem]/stat:text-figure" : "text-[24px]/[28px] @[13rem]/stat:text-figure")} />
          {delta !== undefined && <StatDelta delta={delta} lowerIsBetter={lowerIsBetter} label={deltaLabel} />}
          {series && <Sparkline series={series} className="mt-1" />}
        </>
      )}
    </div>
  )
}

function StatGrid({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="stat-grid" className="@container/stats w-full min-w-0">
      <div className={cn("grid grid-cols-1 gap-3 @sm/stats:grid-cols-2 @3xl/stats:grid-cols-4", className)} {...props}>
        {children}
      </div>
    </div>
  )
}

export { StatCard, StatGrid, StatDelta, MetricValue, formatMetric, metricSpec, deltaTone }
export type { StatCardProps, StatDeltaProps, MetricFormat }
