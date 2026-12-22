"use client"

import * as React from "react"
import { usePlotArea, useXAxisScale, useYAxisScale, ZIndexLayer } from "recharts"
import { ArrowDownRightIcon, ArrowUpRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Slider } from "@/components/ui/slider"

/** `color` paints one point apart from the series: its bar, or a dot on the line and area. */
type TrendPoint = {
  label: string
  value: number
  previous?: number
  color?: string
  /** One number per series key. `value` stays the figure for the whole point. */
  values?: Record<string, number>
}
type TrendSeries = { key: string; label: string; color?: string }
type TrendEvent = { /** The `label` of the point it happened on. */ at: string; title: string }

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" })

function Change({ value, previous, goodDirection }: { value: number; previous: number; goodDirection: "up" | "down" }) {
  const ratio = previous ? (value - previous) / previous : 0
  const good = ratio === 0 ? null : (ratio > 0) === (goodDirection === "up")
  const Icon = ratio < 0 ? ArrowDownRightIcon : ArrowUpRightIcon
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 font-medium tabular-nums",
        good === null ? "text-muted-foreground" : good ? "text-ok" : "text-destructive"
      )}
    >
      {ratio !== 0 && <Icon aria-hidden className="size-3.5" />}
      {percent.format(ratio)}
    </span>
  )
}

function Row({ color, label, value }: { color: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: color }} />
      <span className="text-muted-foreground">{label}</span>
      <span className="ml-auto pl-3 font-medium tabular-nums">{value}</span>
    </div>
  )
}

/** Width of an element, 0 until it is measured. */
function useWidth() {
  const [width, setWidth] = React.useState(0)
  const ref = React.useCallback((node: HTMLElement | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}

// Stripes of the slab over the last period cut lines into dashes and fills into hatching, so one mark covers every chart type.
function UnfinishedVeil({ id, from, to, bars }: { id: string; from?: string; to: string; bars: boolean }) {
  const x = useXAxisScale()
  const plot = usePlotArea()
  if (!x || !plot) return null
  const start = bars ? x(to, { position: "start" }) : x(from ?? to, { position: "middle" })
  const end = bars ? x(to, { position: "end" }) : plot.x + plot.width
  if (start == null || end == null) return null
  return (
    <ZIndexLayer zIndex={450}>
      <defs>
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="3" height="6" fill="var(--card)" />
        </pattern>
      </defs>
      <rect x={start + (bars ? 0 : 3)} y={plot.y} width={Math.max(0, end - start + 4)} height={plot.height - 1} fill={`url(#${id})`} pointerEvents="none" />
    </ZIndexLayer>
  )
}

const PIN = 9

/** Numbered pins above the plot. Events on one point share a pin, and pins too close to fit in a row step up a row. */
function EventPins({ pins, active }: { pins: { at: string; number: string }[]; active: string | null }) {
  const x = useXAxisScale()
  const plot = usePlotArea()
  if (!x || !plot) return null
  const ends = [-Infinity, -Infinity]
  return (
    <ZIndexLayer zIndex={500}>
      {pins.map((pin) => {
        const cx = x(pin.at, { position: "middle" })
        if (cx == null) return null
        const half = Math.max(PIN, pin.number.length * 3.4 + 5)
        const row = cx - half > ends[0] + 2 ? 0 : 1
        ends[row] = cx + half
        const cy = plot.y - PIN - 4 - row * (PIN * 2 + 2)
        const on = active === pin.at
        return (
          <g key={pin.at} pointerEvents="none">
            <line x1={cx} x2={cx} y1={cy + PIN} y2={plot.y + plot.height} stroke="var(--foreground)" strokeOpacity={on ? 0.9 : 0.4} strokeWidth={on ? 1.5 : 1} />
            <rect x={cx - half} y={cy - PIN} width={half * 2} height={PIN * 2} rx={PIN} fill={on ? "var(--foreground)" : "color-mix(in srgb, var(--foreground) 12%, var(--card))"} />
            <text x={cx} y={cy} dy="0.35em" textAnchor="middle" className={cn("text-meta font-medium", on ? "fill-card" : "fill-foreground")}>
              {pin.number}
            </text>
          </g>
        )
      })}
    </ZIndexLayer>
  )
}

/** Names each line where it ends. Labels that would touch are spread apart and keep a leader back to their line. */
function EndLabels({ at, items }: { at: string; items: { key: string; label: string; value: number }[] }) {
  const x = useXAxisScale()
  const y = useYAxisScale()
  const plot = usePlotArea()
  if (!x || !y || !plot) return null
  const x0 = x(at, { position: "middle" })
  if (x0 == null) return null
  const placed = items
    .map((item) => ({ ...item, from: y(item.value) ?? 0, to: y(item.value) ?? 0 }))
    .sort((a, b) => a.from - b.from)
  placed.forEach((p, i) => i > 0 && (p.to = Math.max(p.to, placed[i - 1].to + 15)))
  const floor = plot.y + plot.height
  for (let i = placed.length - 1, limit = floor; i >= 0; i--, limit -= 15) placed[i].to = Math.min(placed[i].to, limit)
  return (
    <ZIndexLayer zIndex={500}>
      {placed.map((p) => (
        <g key={p.key} pointerEvents="none">
          <polyline points={`${x0 + 2},${p.from} ${x0 + 6},${p.from} ${x0 + 12},${p.to} ${x0 + 14},${p.to}`} fill="none" stroke={`var(--color-${p.key})`} />
          <text x={x0 + 18} y={p.to} dy="0.35em" className="fill-foreground text-caption">
            {p.label}
          </text>
        </g>
      ))}
    </ZIndexLayer>
  )
}

/** The whole series in miniature with a thumb at each end of the part on show. */
function RangeBrush({ data, range, onRangeChange }: { data: TrendPoint[]; range: [number, number]; onRangeChange: (range: [number, number]) => void }) {
  const last = data.length - 1
  const values = data.map((d) => d.value)
  const low = Math.min(...values)
  const span = Math.max(...values) - low || 1
  const points = values.map((v, i) => `${(i / last) * 100},${28 - ((v - low) / span) * 24}`).join(" ")
  const left = `${(range[0] / last) * 100}%`
  const right = `${100 - (range[1] / last) * 100}%`
  return (
    <div>
      {/* The thumbs are 16px and stop at the edge, so the strip is inset by half of one to line up with them. */}
      <div aria-hidden className="relative mx-2 h-8">
        <span className="absolute inset-y-0 rounded-xs bg-wash" style={{ left, right }} />
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
          <polyline points={points} fill="none" stroke="color-mix(in srgb, var(--foreground) 52%, var(--card))" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <Slider
        aria-label="Range shown"
        min={0}
        max={last}
        value={range}
        minStepsBetweenValues={1}
        getAriaLabel={(i) => (i === 0 ? "First point shown" : "Last point shown")}
        getAriaValueText={(_, value) => data[value]?.label ?? ""}
        onValueChange={(next) => Array.isArray(next) && onRangeChange([next[0], next[1]])}
      />
      <div className="flex justify-between gap-3 text-caption text-muted-foreground tabular-nums">
        <span>{data[range[0]].label}</span>
        <span>{data[range[1]].label}</span>
      </div>
    </div>
  )
}

export { Change, EndLabels, EventPins, percent, RangeBrush, Row, UnfinishedVeil, useWidth }
export type { TrendEvent, TrendPoint, TrendSeries }
