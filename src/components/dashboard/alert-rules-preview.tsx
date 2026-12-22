"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { niceStep, rangeOf, snap, type AlertFiring, type AlertMetric, type AlertRule } from "@/components/dashboard/alert-rules-model"

type AlertPreviewProps = {
  metric: AlertMetric
  /** The rule as drawn, which may still be a draft. */
  rule: AlertRule
  /** Threshold the axis is built for. */
  anchor: number
  firings: AlertFiring[]
  timeZone: string
  format: (value: number) => string
  /** Leave it out for a line nobody can move. */
  onThresholdChange?: (threshold: number) => void
}

/** The real series with the threshold on it. Marks under the plot are the times the rule fires. */
function AlertPreview({ metric, rule, anchor, firings, timeZone, format, onThresholdChange }: AlertPreviewProps) {
  const id = React.useId()
  const plot = React.useRef<HTMLDivElement>(null)
  const { values } = metric
  const last = Math.max(1, values.length - 1)
  const { low, high } = rangeOf(values, rule.direction, anchor)
  const step = niceStep((high - low) / 80)
  const top = (value: number) => 100 - ((Math.max(low, Math.min(high, value)) - low) / (high - low)) * 100
  const line = top(rule.threshold)
  const path = React.useMemo(
    () => values.map((value, i) => (value === null ? "" : `${i && values[i - 1] !== null ? "L" : "M"}${i} ${(100 - ((value - low) / (high - low)) * 100).toFixed(2)}`)).join(""),
    [values, low, high]
  )
  const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone })
  const dates = [0, 1 / 3, 2 / 3, 1].map((share) => day.format(metric.start + Math.round(share * last) * metric.stepMinutes * 60_000))
  const move = (value: number) => onThresholdChange?.(Math.max(low, Math.min(high, snap(value, step))))
  const drag = (event: React.PointerEvent) => {
    const box = plot.current!.getBoundingClientRect()
    move(high - ((event.clientY - box.top) / box.height) * (high - low))
  }
  const onKeyDown = (event: React.KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[event.key]
    if (!by) return
    event.preventDefault()
    move(rule.threshold + by * step)
  }

  return (
    <div className="min-w-0">
      <div ref={plot} className="relative h-40">
        <svg role="img" aria-label={`${metric.label}, ${dates[0]} to ${dates[3]}. ${rule.direction === "above" ? "Above" : "Below"} ${format(rule.threshold)} it counts.`} viewBox={`0 0 ${last} 100`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <clipPath id={id}>
              {firings.map((firing) => (
                <rect key={firing.start} x={firing.start - 1} width={firing.end - firing.start + 2} y={-5} height={110} />
              ))}
            </clipPath>
          </defs>
          {firings.map((firing) => (
            <rect key={firing.start} x={firing.start - 1} width={firing.end - firing.start + 2} y={0} height={100} className="fill-destructive/12" />
          ))}
          <path d={path} fill="none" vectorEffect="non-scaling-stroke" strokeLinejoin="round" className="stroke-ink-36 [stroke-width:1.25px]" />
          <path d={path} fill="none" clipPath={`url(#${id})`} vectorEffect="non-scaling-stroke" strokeLinejoin="round" className="stroke-destructive [stroke-width:1.75px]" />
        </svg>
        <span aria-hidden className="absolute top-0 left-0 rounded-dot bg-card/80 pr-1 text-caption text-muted-foreground tabular-nums">{format(snap(high, step))}</span>
        <div
          onPointerDown={(event) => {
            if (!onThresholdChange) return
            event.currentTarget.setPointerCapture(event.pointerId)
            drag(event)
          }}
          onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && drag(event)}
          style={{ top: `${line}%` }}
          className={cn("group/line absolute inset-x-0 flex h-6 -translate-y-1/2 items-center pointer-coarse:h-11", onThresholdChange && "cursor-ns-resize touch-none")}
        >
          <span aria-hidden className="h-0 flex-1 border-t-[1.5px] border-dashed border-foreground" />
          <span
            role={onThresholdChange ? "slider" : undefined}
            tabIndex={onThresholdChange ? 0 : undefined}
            aria-label={onThresholdChange ? "Threshold" : undefined}
            aria-orientation={onThresholdChange ? "vertical" : undefined}
            aria-valuemin={onThresholdChange ? low : undefined}
            aria-valuemax={onThresholdChange ? high : undefined}
            aria-valuenow={onThresholdChange ? rule.threshold : undefined}
            aria-valuetext={onThresholdChange ? `${format(rule.threshold)}, fires ${firings.length} times` : undefined}
            onKeyDown={onThresholdChange && onKeyDown}
            className="flex h-[22px] items-center rounded-full bg-primary px-2 text-meta font-medium text-primary-foreground tabular-nums outline-none focus-visible:shadow-focus"
          >
            {format(rule.threshold)}
          </span>
        </div>
      </div>
      <div aria-hidden className="relative mt-1 h-3 border-t border-border">
        {firings.map((firing) => (
          <span key={firing.start} style={{ left: `${(firing.fired / last) * 100}%` }} className="absolute top-1 h-2 w-[3px] -translate-x-1/2 rounded-dot bg-destructive" />
        ))}
      </div>
      <div aria-hidden className="mt-0.5 flex justify-between text-caption text-muted-foreground tabular-nums">
        {dates.map((date, i) => <span key={i}>{date}</span>)}
      </div>
    </div>
  )
}

export { AlertPreview }
