"use client"

import * as React from "react"
import { Bar, BarChart, BarStack, CartesianGrid, Cell, ReferenceArea, XAxis, YAxis } from "recharts"
import { useReducedMotion } from "motion/react"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartStackSegment, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import type { LogEntry } from "@/components/dashboard/log-stream"
import { minuteLabel } from "@/components/dashboard/log-stream-data"

type LogRange = [number, number]

const config = {
  ok: { label: "2xx", color: "var(--chart-1)" },
  limited: { label: "429", color: "var(--pt-warn)" },
  failed: { label: "5xx", color: "var(--destructive)" },
} satisfies ChartConfig

const KEYS = ["ok", "limited", "failed"] as const
const num = new Intl.NumberFormat("en-US")

type LogsExplorerHistogramProps = {
  entries: LogEntry[]
  /** First and last minute bucket on the axis. */
  span: LogRange
  range: LogRange | null
  onRangeChange: (range: LogRange | null) => void
}

/** Requests per minute, stacked by status. Drag across bars, or use Shift and the arrow keys, to pick a window. */
function LogsExplorerHistogram({ entries, span, range, onRangeChange }: LogsExplorerHistogramProps) {
  const animate = !useReducedMotion()
  const hintId = React.useId()
  const [drag, setDrag] = React.useState<LogRange | null>(null)
  const plotRef = React.useRef<HTMLDivElement>(null)
  const [first, last] = span

  const data = Array.from({ length: last - first + 1 }, (_, i) => ({ bucket: first + i, label: minuteLabel(first + i), ok: 0, limited: 0, failed: 0 }))
  for (const e of entries) {
    const row = data[e.bucket - first]
    if (!row) continue
    if (e.status === 200) row.ok += 1
    else if (e.status === 429) row.limited += 1
    else row.failed += 1
  }

  const sel: LogRange | null = drag ? [first + Math.min(...drag), first + Math.max(...drag)] : range
  const totals = data.map((d) => d.ok + d.limited + d.failed)
  const peakAt = totals.indexOf(Math.max(...totals))
  const summary = `Requests per minute from ${minuteLabel(first)} to ${minuteLabel(last)} UTC, ${num.format(entries.length)} in total, peaking at ${num.format(totals[peakAt] ?? 0)} at ${minuteLabel(first + peakAt)}.${range ? ` Window ${minuteLabel(range[0])} to ${minuteLabel(range[1])} selected.` : ""}`

  const commit = (r: LogRange) => {
    const next: LogRange = [first + Math.min(...r), first + Math.max(...r)]
    // Clicking the single bar that is already chosen clears it.
    const same = range && next[0] === next[1] && range[0] === next[0] && range[1] === next[1]
    onRangeChange(same ? null : next)
  }
  const endDrag = () => {
    if (drag) commit(drag)
    setDrag(null)
  }

  // Pointer events, not the chart's mouse handlers, so a finger drags a window the same way a mouse does.
  // The grid spans the plot, so its box maps a pointer x to a bucket.
  const bucketAt = (e: React.PointerEvent, inside: boolean) => {
    const plot = plotRef.current?.querySelector(".recharts-cartesian-grid")?.getBoundingClientRect()
    if (!plot?.width) return null
    if (inside && (e.clientY < plot.top || e.clientY > plot.bottom || e.clientX < plot.left || e.clientX > plot.right)) return null
    return Math.min(data.length - 1, Math.max(0, Math.floor(((e.clientX - plot.left) / plot.width) * data.length)))
  }
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    const i = bucketAt(e, true)
    if (i === null) return
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag([i, i])
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const i = drag && bucketAt(e, false)
    if (drag && i != null && i !== drag[1]) setDrag([drag[0], i])
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const clamp = (b: number) => Math.min(last, Math.max(first, b))
    if (e.key === "Escape" && range) {
      e.preventDefault()
      onRangeChange(null)
      return
    }
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
    e.preventDefault()
    const step = e.key === "ArrowLeft" ? -1 : 1
    if (!range) return onRangeChange([last, last])
    if (e.shiftKey) onRangeChange(step < 0 ? [clamp(range[0] - 1), range[1]] : [range[0], clamp(range[1] + 1)])
    else {
      const width = range[1] - range[0]
      const lo = Math.min(last - width, Math.max(first, range[0] + step))
      onRangeChange([lo, lo + width])
    }
  }

  return (
    <div
      role="group"
      aria-label="Requests over time"
      aria-describedby={hintId}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={() => setDrag(null)}
      ref={plotRef}
      className="-mx-1 cursor-crosshair touch-pan-y rounded-sm px-1 outline-none select-none focus-visible:shadow-focus"
    >
      <ChartContainer config={config} aria-label={summary} className="aspect-auto h-40 w-full" initialDimension={{ width: 640, height: 160 }}>
        <BarChart data={data} margin={{ left: 0, right: 4, top: 6, bottom: 0 }} barCategoryGap={1}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={6} interval="equidistantPreserveStart" minTickGap={28} />
          <YAxis tickLine={false} axisLine={false} width={28} tickCount={3} allowDecimals={false} />
          {!drag && <ChartTooltip content={<ChartTooltipContent labelFormatter={(l) => `${l} UTC`} />} />}
          <ChartLegend content={<ChartLegendContent />} />
          <BarStack radius={[2, 2, 0, 0]}>
            {KEYS.map((key) => (
              <Bar key={key} dataKey={key} shape={ChartStackSegment} fill={`var(--color-${key})`} isAnimationActive={animate && !drag}>
                {data.map((d) => (
                  <Cell key={d.bucket} fillOpacity={!sel || (d.bucket >= sel[0] && d.bucket <= sel[1]) ? 1 : 0.28} />
                ))}
              </Bar>
            ))}
          </BarStack>
          {sel && (
            <ReferenceArea
              x1={minuteLabel(sel[0])}
              x2={minuteLabel(sel[1])}
              fill="var(--foreground)"
              fillOpacity={0.06}
              stroke="var(--ring)"
              strokeOpacity={0.5}
              ifOverflow="visible"
            />
          )}
        </BarChart>
      </ChartContainer>
      <p id={hintId} className="sr-only">
        Drag across the bars to filter the requests to a window. With the keyboard, the arrow keys move the window, Shift and an arrow key widen it, and Escape clears it.
      </p>
    </div>
  )
}

export { LogsExplorerHistogram }
export type { LogRange }
