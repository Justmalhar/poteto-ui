"use client"

import * as React from "react"
import { CartesianGrid, getNiceTickValues, Scatter, ScatterChart, usePlotArea, useXAxisScale, useYAxisScale, XAxis, YAxis, ZIndexLayer } from "recharts"
import { cn } from "@/lib/utils"
import { ChartContainer } from "@/components/ui/chart"
import { logTicks, placeLabels, type JudgedPoint } from "@/components/dashboard/quality-cost-map-model"

type MapChartProps = {
  points: JudgedPoint[]
  pinned: string[]
  active: string | null
  log: boolean
  accent: string
  summary: string
  describe: (point: JudgedPoint) => string
  formatCost: (value: number) => string
  formatQuality: (value: number) => string
  onActive: (name: string | null) => void
  onPin: (name: string) => void
}

const GREY = "color-mix(in srgb, var(--foreground) 52%, var(--card))"
const MOVE = "transition-transform duration-[420ms] ease-fold motion-reduce:transition-none"

function Marks({ points, pinned, active, accent, describe, onActive, onPin }: MapChartProps) {
  const x = useXAxisScale()
  const y = useYAxisScale()
  const plot = usePlotArea()
  const [stop, setStop] = React.useState<string | null>(null)
  const root = React.useRef<SVGGElement>(null)
  const id = React.useId().replace(/:/g, "")
  if (!x || !y || !plot || !points.length) return null

  const most = Math.max(...points.map((p) => p.requests), 1)
  const small = plot.width < 380
  const marks = points.map((p) => ({ ...p, x: x(p.cost) ?? 0, y: y(p.quality) ?? 0, r: (small ? 5 : 6) + Math.sqrt(p.requests / most) * (small ? 9 : 15) }))
  const rank = (m: (typeof marks)[number]) => (pinned.includes(m.name) ? 0 : m.verdict === "frontier" ? 1 : 2)
  const frontier = marks.filter((m) => m.verdict === "frontier")
  const floor = plot.y + plot.height
  const edge = plot.x + plot.width
  // Steps, because a budget between two choices still buys only the cheaper one.
  const steps = frontier.map((m, i) => (i === 0 ? `M${m.x},${floor}V${m.y}` : `H${m.x}V${m.y}`)).join("") + `H${edge}`
  const lines = frontier.flatMap((m, i) => {
    const before = frontier[i - 1]?.y ?? floor
    return [
      { x: m.x - 1, y: m.y, w: 2, h: before - m.y },
      { x: m.x, y: m.y - 1, w: (frontier[i + 1]?.x ?? edge) - m.x, h: 2 },
    ]
  })
  const labels = placeLabels(
    [...marks].sort((a, b) => rank(a) - rank(b) || b.requests - a.requests),
    { x: plot.x, y: plot.y, w: plot.width, h: plot.height },
    lines
  )
  const current = active ?? pinned.at(-1) ?? null
  const tab = points.some((p) => p.name === stop) ? stop : (pinned[0] ?? points[0].name)

  const move = (event: React.KeyboardEvent, index: number) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key]
    const to = event.key === "Home" ? 0 : event.key === "End" ? points.length - 1 : step ? index + step : null
    if (event.key === "Enter" || event.key === " ") onPin(points[index].name)
    else if (to === null) return
    event.preventDefault()
    if (to !== null) root.current?.querySelector<SVGGElement>(`[data-mark="${to}"]`)?.focus()
  }

  return (
    <ZIndexLayer zIndex={600}>
      <g ref={root}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity={0.12} />
            <stop offset="100%" stopColor={accent} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {frontier.length > 0 && (
          <g pointerEvents="none">
            <path d={`${steps}V${floor}Z`} fill={`url(#${id})`} />
            <path d={steps} fill="none" stroke={accent} strokeWidth={1.5} strokeLinejoin="round" />
          </g>
        )}
        {/* Big marks first, so a small one on top can still be pressed. */}
        {marks
          .map((m, index) => ({ ...m, index }))
          .sort((a, b) => b.r - a.r)
          .map((m) => {
            const label = labels.get(m.name)
            const on = pinned.includes(m.name)
            const color = m.verdict === "frontier" ? accent : GREY
            const name = active === m.name && !label
            return (
              <g
                key={m.name}
                data-mark={m.index}
                role="button"
                tabIndex={m.name === tab ? 0 : -1}
                aria-pressed={on}
                aria-label={describe(m)}
                onPointerEnter={(event) => event.pointerType === "mouse" && onActive(m.name)}
                onPointerLeave={() => onActive(null)}
                onFocus={(event) => {
                  setStop(m.name)
                  if (event.currentTarget.matches(":focus-visible")) onActive(m.name)
                }}
                onBlur={() => onActive(null)}
                onClick={() => {
                  setStop(m.name)
                  onPin(m.name)
                }}
                onKeyDown={(event) => move(event, m.index)}
                style={{ transform: `translate(${m.x}px, ${m.y}px)` }}
                className={cn("group/mark cursor-pointer outline-none", MOVE)}
              >
                <circle r={Math.max(16, m.r)} fill="transparent" className="pointer-coarse:[r:22px]" />
                <circle r={m.r + 5} fill="none" stroke="var(--ring)" strokeWidth={2} className="opacity-0 group-focus-visible/mark:opacity-100" />
                {on && <circle r={m.r + 3.5} fill="none" stroke="var(--foreground)" strokeWidth={1.5} />}
                {m.verdict === "unproven" ? (
                  <circle r={m.r} fill="var(--card)" stroke={GREY} strokeWidth={1.5} strokeDasharray="3 3" />
                ) : (
                  <>
                    <circle r={m.r + 1.5} fill="var(--card)" />
                    <circle r={m.r} fill={color} fillOpacity={m.name === current ? 1 : m.verdict === "frontier" ? 0.85 : 0.6} className="transition-[fill-opacity] duration-[160ms]" />
                  </>
                )}
                {(label || name) && (
                  <text
                    x={label ? label.x - m.x : 0}
                    y={label ? label.y - m.y : -m.r - 12}
                    dy="0.35em"
                    textAnchor="middle"
                    stroke="var(--card)"
                    strokeWidth={4}
                    strokeLinejoin="round"
                    paintOrder="stroke"
                    pointerEvents="none"
                    className={cn("text-caption font-medium", m.verdict === "frontier" || on || active === m.name ? "fill-foreground" : "fill-muted-foreground")}
                  >
                    {m.name}
                  </text>
                )}
              </g>
            )
          })}
      </g>
    </ZIndexLayer>
  )
}

function MapChart(props: MapChartProps) {
  const { points, log, summary, formatCost, formatQuality } = props
  const costs = points.map((p) => p.cost)
  const scores = points.map((p) => p.quality)
  const low = Math.min(...costs)
  const high = Math.max(...costs)
  // Position carries the value here, not length, so the linear axis may start near the data. At zero it leaves room for half a mark.
  const nice = getNiceTickValues([Math.max(0, low - (high - low) * 0.15), high + (high - low) * 0.15], 6)
  const xDomain: [number, number] = log || high === low ? [low / 1.7, high * 1.7] : [nice[0] === 0 ? nice[nice.length - 1] * -0.05 : nice[0], nice[nice.length - 1]]
  const step = Math.max(...scores) - Math.min(...scores) > 0.25 ? 0.1 : 0.05
  const yDomain: [number, number] = [
    Math.max(0, Math.floor((Math.min(...scores) - step * 0.6) / step) * step),
    Math.min(1, Math.ceil((Math.max(...scores) + step * 0.6) / step) * step),
  ]
  const yTicks = Array.from({ length: Math.round((yDomain[1] - yDomain[0]) / step) + 1 }, (_, i) => yDomain[0] + i * step)
  return (
    <ChartContainer config={{}} aria-label={summary} initialDimension={{ width: 680, height: 340 }} className="aspect-auto h-72 w-full @xl/panel:h-85">
      <ScatterChart accessibilityLayer={false} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          type="number"
          dataKey="cost"
          scale={log ? "log" : "linear"}
          domain={xDomain}
          ticks={log || high === low ? logTicks(xDomain, 7) : nice}
          allowDataOverflow
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          minTickGap={16}
          tickFormatter={formatCost}
        />
        <YAxis type="number" dataKey="quality" domain={yDomain} ticks={yTicks} allowDataOverflow tickLine={false} axisLine={false} width={40} tickFormatter={formatQuality} />
        {/* Recharts builds the scales from this series. The marks draw themselves, so that they take focus and never cover a name. */}
        <Scatter data={points} shape={() => <g />} isAnimationActive={false} />
        <Marks {...props} />
      </ScatterChart>
    </ChartContainer>
  )
}

export { MapChart }
