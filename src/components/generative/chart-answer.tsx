"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, Text, XAxis, YAxis, type XAxisTickContentProps } from "recharts"
import { ChartColumnIcon, ChartLineIcon, ChartPieIcon, TableIcon } from "lucide-react"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardBody,
  AnswerCardDelta,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type ChartAnswerKind = "line" | "bar" | "donut"
type ChartAnswerView = "chart" | "table"

/** Mirrors a chart tool output: one category column and one or more value series. */
type ChartAnswerData = {
  kind: ChartAnswerKind
  title: string
  /** The one line takeaway shown above the chart. */
  insight: string
  source?: string
  /** The row key holding each category, such as "month". */
  categoryKey: string
  categoryLabel?: string
  /** Value series, at most five. A donut reads only the first. */
  series: { key: string; label: string }[]
  rows: Record<string, string | number>[]
  format?: Intl.NumberFormatOptions
  /** Read aloud as the chart's label, such as "Revenue rose from 1.2M in Jan to 2.4M in Jun". */
  summary: string
  /** An optional headline number above the chart. */
  figure?: { value: number; label: string; format?: Intl.NumberFormatOptions; delta?: number }
}

type ChartAnswerProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: ChartAnswerData
    defaultView?: ChartAnswerView
    /** Swap the hues for ink strengths, strongest first. */
    mono?: boolean
    actions?: React.ReactNode
  }

const PALETTE = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]
// The donut's side list sits outside ChartContainer, so it needs the same mono swap ChartContainer applies inside.
const MONO_VARS = {
  "--chart-1": "var(--foreground)",
  "--chart-2": "color-mix(in srgb, var(--foreground) 76%, var(--card))",
  "--chart-3": "color-mix(in srgb, var(--foreground) 54%, var(--card))",
  "--chart-4": "color-mix(in srgb, var(--foreground) 36%, var(--card))",
  "--chart-5": "color-mix(in srgb, var(--foreground) 22%, var(--card))",
} as React.CSSProperties
const ICONS = { line: ChartLineIcon, bar: ChartColumnIcon, donut: ChartPieIcon }
const CHART_HEIGHT = "aspect-auto h-56 w-full"
const INITIAL = { width: 480, height: 224 }

// The stock tooltip prints raw numbers; this keeps its row anatomy but formats the value with the answer's own options.
function tooltipFormatter(config: ChartConfig, format?: Intl.NumberFormatOptions) {
  const TooltipRow = (value: unknown, name: unknown, item: { color?: string; payload?: { fill?: string } }) => (
    <div className="flex w-full items-center gap-2">
      <span className="size-2 shrink-0 rounded-dot" style={{ background: item.payload?.fill ?? item.color }} />
      <span className="flex-1 text-muted-foreground">{config[String(name)]?.label ?? String(name)}</span>
      <span className="font-medium text-foreground tabular-nums">
        {typeof value === "number" ? new Intl.NumberFormat("en-US", format).format(value) : String(value)}
      </span>
    </div>
  )
  return TooltipRow
}

function ChartSkeleton({ data }: { data?: ChartAnswerData }) {
  return (
    <>
      <div className="flex flex-col gap-2">
        {data?.figure && <Skeleton className="h-8 w-40 max-w-full rounded-xs" />}
        <div className="flex flex-col">
          <Skeleton className="my-0.5 h-3.5 w-full rounded-full" />
          <Skeleton className="my-0.5 h-3.5 w-2/3 rounded-full" />
        </div>
      </div>
      {data?.kind === "donut" ? (
        <div className="flex flex-col items-center gap-4 @md/answer-card:flex-row @md/answer-card:gap-6">
          <Skeleton className="size-48 shrink-0 rounded-full" />
          <div className="flex w-full min-w-0 flex-col">
            {data.rows.slice(0, 5).map((_, i) => (
              <div key={i} className="border-t border-border py-2 first:border-t-0">
                <Skeleton className="my-[1.5px] h-3.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <Skeleton className="h-56 w-full rounded-sm" />
      )}
    </>
  )
}

// Wraps each category inside its own band, so a long name breaks onto a second line instead of hiding its neighbours.
function BandTick({ payload, width, visibleTicksCount, tickFormatter: _, ...props }: XAxisTickContentProps) {
  return (
    <Text {...props} width={Number(width) / visibleTicksCount} className="recharts-cartesian-axis-tick-value">
      {String(payload.value)}
    </Text>
  )
}

function CartesianView({ data, config, reduce }: { data: ChartAnswerData; config: ChartConfig; reduce: boolean | null }) {
  const series = data.series.slice(0, 5)
  const fmt = new Intl.NumberFormat("en-US", { ...data.format, notation: "compact", maximumFractionDigits: 1 })
  const grid = <CartesianGrid vertical={false} />
  // Past six bars the bands are too narrow to wrap a word, so recharts goes back to thinning the labels.
  const everyLabel = data.kind === "bar" && data.rows.length <= 6
  const x = (
    <XAxis
      dataKey={data.categoryKey}
      tickLine={false}
      axisLine={false}
      tickMargin={8}
      minTickGap={12}
      {...(everyLabel && { interval: 0, height: 40, tick: BandTick })}
    />
  )
  const y = <YAxis tickLine={false} axisLine={false} width={48} tickMargin={4} tickFormatter={(v: number) => fmt.format(v)} />
  const tooltip = (
    <ChartTooltip
      cursor={data.kind === "bar" ? undefined : false}
      content={<ChartTooltipContent formatter={tooltipFormatter(config, data.format)} />}
    />
  )
  const legend = series.length > 1 && <ChartLegend content={<ChartLegendContent />} />
  if (data.kind === "bar") {
    return (
      <BarChart data={data.rows} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={3}>
        {grid}
        {x}
        {y}
        {tooltip}
        {legend}
        {series.map((s) => (
          <Bar key={s.key} dataKey={s.key} fill={`var(--color-${s.key})`} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={!reduce} />
        ))}
      </BarChart>
    )
  }
  return (
    <LineChart data={data.rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
      {grid}
      {x}
      {y}
      {tooltip}
      {legend}
      {series.map((s) => (
        <Line
          key={s.key}
          dataKey={s.key}
          type="monotone"
          stroke={`var(--color-${s.key})`}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
          isAnimationActive={!reduce}
          animationDuration={820}
        />
      ))}
    </LineChart>
  )
}

function ChartAnswer({ data, defaultView = "chart", mono, actions, state = "ready", ...props }: ChartAnswerProps) {
  const reduce = useReducedMotion()
  const [view, setView] = React.useState<ChartAnswerView>(defaultView)
  const Icon = data ? ICONS[data.kind] : ChartLineIcon
  const donut = data?.kind === "donut"
  const valueKey = data?.series[0]?.key ?? "value"
  const total = donut && data ? data.rows.reduce((sum, r) => sum + Number(r[valueKey] ?? 0), 0) : 0
  const value = (v: string | number | undefined) =>
    typeof v === "number" ? new Intl.NumberFormat("en-US", data?.format).format(v) : (v ?? "")
  const share = (v: number) => new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 }).format(total ? v / total : 0)

  // Donut slices get their own keys so each one can carry a palette color and dim its siblings on hover.
  const slices = donut && data ? data.rows.slice(0, 5).map((r, i) => ({ key: `s${i}`, name: String(r[data.categoryKey]), value: Number(r[valueKey] ?? 0) })) : []
  const config: ChartConfig = donut
    ? Object.fromEntries(slices.map((s, i) => [s.key, { label: s.name, color: PALETTE[i] }]))
    : Object.fromEntries((data?.series ?? []).slice(0, 5).map((s, i) => [s.key, { label: s.label, color: PALETTE[i] }]))

  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<Icon />}
        title={data?.title ?? "Chart"}
        source={data?.source ?? "Chart"}
        action={
          data && (
            <ToggleGroup
              size="sm"
              aria-label="View"
              value={[view]}
              onValueChange={(v: string[]) => v[0] && setView(v[0] as ChartAnswerView)}
            >
              <ToggleGroupItem value="chart" aria-label="Chart view" className="px-2">
                <Icon aria-hidden />
              </ToggleGroupItem>
              <ToggleGroupItem value="table" aria-label="Table view" className="px-2">
                <TableIcon aria-hidden />
              </ToggleGroupItem>
            </ToggleGroup>
          )
        }
      />
      <AnswerCardBody skeleton={<ChartSkeleton data={data} />}>
        {data && (
          <>
            <div className="flex flex-col gap-2">
              {data.figure && (
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <NumberTicker value={data.figure.value} format={data.figure.format ?? data.format} className="text-figure font-medium text-foreground" />
                  {data.figure.delta !== undefined && <AnswerCardDelta value={data.figure.delta} format={(v) => `${v.toFixed(1)}%`} pill className="self-center" />}
                  <span className="text-caption font-medium text-muted-foreground">{data.figure.label}</span>
                </div>
              )}
              <p className="text-label font-normal text-foreground">{data.insight}</p>
            </div>
            {view === "chart" ? (
              donut ? (
                <div
                  className="flex flex-col items-center gap-4 @md/answer-card:flex-row @md/answer-card:gap-6"
                  style={mono ? MONO_VARS : undefined}
                >
                  <div className="relative size-48 shrink-0">
                    <ChartContainer config={config} initialDimension={{ width: 192, height: 192 }} className="relative z-10 aspect-auto size-48" aria-label={data.summary}>
                      <PieChart margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                        <ChartTooltip content={<ChartTooltipContent nameKey="key" hideLabel formatter={tooltipFormatter(config, data.format)} />} />
                        <Pie
                          data={slices}
                          dataKey="value"
                          nameKey="key"
                          innerRadius="70%"
                          outerRadius="98%"
                          paddingAngle={2}
                          strokeWidth={0}
                          startAngle={90}
                          endAngle={-270}
                          isAnimationActive={!reduce}
                          animationDuration={820}
                        >
                          {slices.map((s) => (
                            <Cell key={s.key} fill={`var(--color-${s.key})`} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ChartContainer>
                    <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-title font-medium text-foreground tabular-nums">{value(total)}</span>
                      <span className="text-caption font-medium text-muted-foreground">Total</span>
                    </div>
                  </div>
                  <ul className="flex w-full min-w-0 flex-col">
                    {slices.map((s, i) => (
                      <li key={s.key} className="flex min-w-0 items-center gap-2.5 border-t border-border py-2 text-ui font-medium first:border-t-0">
                        <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: PALETTE[i] }} />
                        <span className="min-w-0 flex-1 truncate text-foreground">{s.name}</span>
                        <span className="shrink-0 text-muted-foreground tabular-nums">{value(s.value)}</span>
                        <span className="w-10 shrink-0 text-right text-foreground tabular-nums">{share(s.value)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <ChartContainer config={config} mono={mono} initialDimension={INITIAL} className={CHART_HEIGHT} aria-label={data.summary}>
                  <CartesianView data={data} config={config} reduce={reduce} />
                </ChartContainer>
              )
            ) : (
              <div className="-mx-4 max-h-56 overflow-auto [&_[data-slot=table-container]]:overflow-visible">
                <Table>
                  <caption className="sr-only">{data.summary}</caption>
                  <TableHeader className="sticky top-0 z-10 bg-card">
                    <TableRow>
                      <TableHead className="pl-4">{data.categoryLabel ?? data.categoryKey}</TableHead>
                      {(donut ? data.series.slice(0, 1) : data.series.slice(0, 5)).map((s) => (
                        <TableHead key={s.key} numeric className={donut ? undefined : "last:pr-4"}>
                          {s.label}
                        </TableHead>
                      ))}
                      {donut && <TableHead numeric className="pr-4">Share</TableHead>}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.rows.map((row, i) => (
                      <TableRow key={i}>
                        <TableCell className="pl-4 font-medium">{row[data.categoryKey]}</TableCell>
                        {(donut ? data.series.slice(0, 1) : data.series.slice(0, 5)).map((s) => (
                          <TableCell key={s.key} numeric className={donut ? undefined : "last:pr-4"}>
                            {value(row[s.key])}
                          </TableCell>
                        ))}
                        {donut && (
                          <TableCell numeric className="pr-4">
                            {share(Number(row[valueKey] ?? 0))}
                          </TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        )}
      </AnswerCardBody>
      {actions && <AnswerCardFooter>{actions}</AnswerCardFooter>}
    </AnswerCard>
  )
}

export { ChartAnswer }
export type { ChartAnswerProps, ChartAnswerData, ChartAnswerKind, ChartAnswerView }
