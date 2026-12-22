"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { Area, AreaChart, Line, LineChart, XAxis, YAxis } from "recharts"
import { ChartLineIcon } from "lucide-react"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardBody,
  AnswerCardDelta,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

/** Mirrors a get_stock_quote tool output. */
type StockQuote = {
  symbol: string
  name: string
  exchange?: string
  currency?: string
  price: number
  change: number
  changePercent: number
  /** Intraday closes, oldest first, for the sparkline. */
  series: number[]
  stats: {
    open: number
    high: number
    low: number
    volume: number
    marketCap: number
    pe: number | null
  }
  asOf?: string
}

type StockCardBaseProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & { actions?: React.ReactNode; source?: string }

type StockCardProps = StockCardBaseProps & { data?: StockQuote }
/** One row of a compare_stocks tool output. */
type StockCompareQuote = Pick<StockQuote, "symbol" | "name" | "currency" | "price" | "change" | "changePercent" | "series">
type StockCompareCardProps = StockCardBaseProps & { data?: StockCompareQuote[]; title?: string }

const money = (value: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value)
const compact = (value: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(value)

const signedPercent = (value: number) => `${value > 0 ? "+" : ""}${value.toFixed(2)}%`

function trendColor(change: number) {
  return change >= 0 ? "var(--pt-ok)" : "var(--destructive)"
}

function Sparkline({
  series,
  change,
  className,
  initialDimension,
}: {
  series: number[]
  change: number
  className?: string
  initialDimension?: { width: number; height: number }
}) {
  const reduce = useReducedMotion()
  const id = React.useId().replace(/:/g, "")
  const config = { price: { label: "Price", color: trendColor(change) } } satisfies ChartConfig
  const data = series.map((price, i) => ({ i, price }))
  return (
    <ChartContainer
      config={config}
      initialDimension={initialDimension ?? { width: 320, height: 64 }}
      className={className ?? "aspect-auto h-16 w-full"}
      aria-hidden
    >
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 2, left: 0 }}>
        <defs>
          <linearGradient id={`fill-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-price)" stopOpacity={0.18} />
            <stop offset="100%" stopColor="var(--color-price)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <YAxis hide domain={["dataMin", "dataMax"]} />
        <Area
          dataKey="price"
          type="monotone"
          stroke="var(--color-price)"
          strokeWidth={1.5}
          fill={`url(#fill-${id})`}
          isAnimationActive={!reduce}
          animationDuration={820}
        />
      </AreaChart>
    </ChartContainer>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col">
      <dt className="text-caption font-medium text-muted-foreground">{label}</dt>
      <dd className="truncate text-ui font-medium text-foreground tabular-nums">{value}</dd>
    </div>
  )
}

function StockSkeleton() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-8 w-32 rounded-xs" />
        <Skeleton className="h-[22px] w-28 rounded-full" />
      </div>
      <Skeleton className="h-16 w-full rounded-sm" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 @sm/answer-card:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex flex-col">
            <Skeleton className="my-0.5 h-3 w-12 rounded-full" />
            <Skeleton className="my-[1.5px] h-3.5 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </>
  )
}

function StockCard({ data, actions, source, state = "ready", ...props }: StockCardProps) {
  const currency = data?.currency ?? "USD"
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<ChartLineIcon />}
        title={data ? `${data.symbol} ${data.name}` : "Quote"}
        source={source ?? (data ? [data.exchange, data.asOf].filter(Boolean).join(", ") : "Market data")}
      />
      <AnswerCardBody skeleton={<StockSkeleton />}>
        {data && (
          <>
            <div className="flex flex-col gap-2">
              <NumberTicker
                value={data.price}
                format={{ style: "currency", currency }}
                className="self-start text-figure font-medium text-foreground"
              />
              <div className="flex flex-wrap items-center gap-2 text-ui font-medium">
                <AnswerCardDelta value={data.changePercent} pill />
                <span className={data.change >= 0 ? "text-ok tabular-nums" : "text-destructive tabular-nums"}>
                  {data.change >= 0 ? "+" : "-"}
                  {money(Math.abs(data.change), currency)}
                </span>
                <span className="text-caption text-muted-foreground">Today</span>
              </div>
            </div>
            <Sparkline series={data.series} change={data.change} />
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 @sm/answer-card:grid-cols-3">
              <Stat label="Open" value={money(data.stats.open, currency)} />
              <Stat label="High" value={money(data.stats.high, currency)} />
              <Stat label="Low" value={money(data.stats.low, currency)} />
              <Stat label="Volume" value={compact(data.stats.volume)} />
              <Stat label="Market cap" value={compact(data.stats.marketCap)} />
              <Stat label="P/E" value={data.stats.pe === null ? "n/a" : data.stats.pe.toFixed(2)} />
            </dl>
          </>
        )}
      </AnswerCardBody>
      {actions && <AnswerCardFooter>{actions}</AnswerCardFooter>}
    </AnswerCard>
  )
}

const SERIES_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"]

function CompareSkeleton() {
  return (
    <>
      <Skeleton className="h-28 w-full rounded-sm" />
      <div className="flex flex-col">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="my-1 h-[43px] w-full rounded-sm" />
        ))}
      </div>
    </>
  )
}

function StockCompareCard({ data, actions, source, title, state = "ready", ...props }: StockCompareCardProps) {
  const reduce = useReducedMotion()
  const quotes = data?.slice(0, 5) ?? []
  const config = Object.fromEntries(
    quotes.map((q, i) => [`s${i}`, { label: q.symbol, color: SERIES_COLORS[i] }])
  ) satisfies ChartConfig
  // Rebase every series to percent change from its first close so different prices share one axis.
  const length = Math.min(...quotes.map((q) => q.series.length))
  const rows = Array.from({ length: quotes.length ? length : 0 }, (_, i) =>
    Object.fromEntries([["i", i], ...quotes.map((q, k) => [`s${k}`, +((q.series[i] / q.series[0] - 1) * 100).toFixed(2)])])
  )
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<ChartLineIcon />}
        title={title ?? (quotes.length ? quotes.map((q) => q.symbol).join(" vs ") : "Compare")}
        source={source ?? "Percent change today"}
      />
      <AnswerCardBody skeleton={<CompareSkeleton />}>
        {quotes.length > 0 && (
          <>
            <ChartContainer
              config={config}
              initialDimension={{ width: 320, height: 112 }}
              className="aspect-auto h-28 w-full"
              aria-label="Percent change today by ticker"
            >
              <LineChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                <XAxis dataKey="i" hide />
                <YAxis hide domain={["dataMin - 0.5", "dataMax + 0.5"]} />
                <ChartTooltip cursor={false} content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(value, name, item) => (
                        <>
                          <span className="size-2 shrink-0 rounded-dot" style={{ background: item.color }} />
                          <span className="flex-1 text-muted-foreground">{config[String(name)]?.label}</span>
                          <span className="font-medium text-foreground tabular-nums">{signedPercent(Number(value))}</span>
                        </>
                      )}
                    />
                  } />
                {quotes.map((q, index) => (
                  <Line
                    key={q.symbol}
                    dataKey={`s${index}`}
                    type="monotone"
                    stroke={`var(--color-s${index})`}
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={!reduce}
                    animationDuration={820}
                  />
                ))}
              </LineChart>
            </ChartContainer>
            <ul className="-mx-2 flex flex-col">
              {quotes.map((q, i) => (
                <li key={q.symbol} className="flex min-w-0 items-center gap-3 rounded-sm px-2 py-2 hover:bg-wash-faint">
                  <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: SERIES_COLORS[i] }} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-ui font-medium text-foreground">{q.symbol}</span>
                    <span className="truncate text-caption font-medium text-muted-foreground">{q.name}</span>
                  </div>
                  {/* Always mounted: a chart under display:none measures 0 by 0 and recharts warns on every render. */}
                  <Sparkline
                    series={q.series}
                    change={q.change}
                    initialDimension={{ width: 48, height: 32 }}
                    className="aspect-auto h-8 w-12 shrink-0 @sm/answer-card:w-20"
                  />
                  <div className="flex shrink-0 flex-col items-end gap-0.5">
                    <span className="text-ui font-medium text-foreground tabular-nums">{money(q.price, q.currency)}</span>
                    <AnswerCardDelta value={q.changePercent} className="text-caption" />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </AnswerCardBody>
      {actions && <AnswerCardFooter>{actions}</AnswerCardFooter>}
    </AnswerCard>
  )
}

export { StockCard, StockCompareCard }
export type { StockQuote, StockCompareQuote, StockCardProps, StockCompareCardProps }
