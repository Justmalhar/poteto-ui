"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { Line, LineChart, XAxis, YAxis } from "recharts"
import {
  CloudFogIcon,
  CloudIcon,
  CloudLightningIcon,
  CloudRainIcon,
  CloudSunIcon,
  SnowflakeIcon,
  SunIcon,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type WeatherCondition = "clear" | "partly-cloudy" | "cloudy" | "rain" | "storm" | "snow" | "fog"

/** Mirrors a get_weather tool output. */
type WeatherData = {
  location: string
  source?: string
  unit: "C" | "F"
  temperature: number
  condition: WeatherCondition
  high: number
  low: number
  feelsLike?: number
  hourly: { time: string; temperature: number }[]
  daily: { day: string; condition: WeatherCondition; high: number; low: number }[]
}

type WeatherCardProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: WeatherData
    actions?: React.ReactNode
  }

const CONDITIONS: Record<WeatherCondition, { label: string; icon: LucideIcon }> = {
  clear: { label: "Clear", icon: SunIcon },
  "partly-cloudy": { label: "Partly cloudy", icon: CloudSunIcon },
  cloudy: { label: "Cloudy", icon: CloudIcon },
  rain: { label: "Rain", icon: CloudRainIcon },
  storm: { label: "Thunderstorms", icon: CloudLightningIcon },
  snow: { label: "Snow", icon: SnowflakeIcon },
  fog: { label: "Fog", icon: CloudFogIcon },
}

// Five days in a narrow card so every label keeps its width, all seven once the card has room.
const DAILY_GRID = "grid grid-cols-5 gap-1 @xs/answer-card:grid-cols-7"
const DAILY_EXTRA = "hidden @xs/answer-card:flex"

const chartConfig = { temperature: { label: "Temperature", color: "var(--chart-3)" } } satisfies ChartConfig

function WeatherSkeleton() {
  return (
    <>
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-24 rounded-xs" />
          <Skeleton className="my-px h-[15px] w-40 max-w-full rounded-full" />
        </div>
        <Skeleton className="size-10 rounded-full" />
      </div>
      <Skeleton className="h-24 w-full rounded-sm" />
      <div className={DAILY_GRID}>
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className={cn("h-[90px] rounded-sm", i >= 5 && DAILY_EXTRA)} />
        ))}
      </div>
    </>
  )
}

function WeatherCard({ data, actions, state = "ready", ...props }: WeatherCardProps) {
  const reduce = useReducedMotion()
  const current = data ? CONDITIONS[data.condition] : null
  const deg = (n: number) => `${Math.round(n)}\u00B0`
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={current ? <current.icon strokeWidth={2} /> : <SunIcon />}
        title={data?.location ?? "Weather"}
        source={data?.source ?? "Weather"}
      />
      <AnswerCardBody skeleton={<WeatherSkeleton />}>
        {data && current && (
          <>
            <div className="flex items-end justify-between gap-4">
              <div className="flex flex-col gap-2">
                <div className="flex items-start text-figure font-medium text-foreground">
                  <NumberTicker value={Math.round(data.temperature)} />
                  <span aria-hidden>{"\u00B0"}</span>
                  <span aria-hidden className="mt-1 text-label text-muted-foreground">{data.unit}</span>
                  <span className="sr-only">{data.unit === "C" ? "degrees Celsius" : "degrees Fahrenheit"}</span>
                </div>
                <p className="flex flex-wrap items-center gap-x-2 text-ui text-muted-foreground">
                  <span className="text-foreground">{current.label}</span>
                  <span>H {deg(data.high)}</span>
                  <span>L {deg(data.low)}</span>
                  {data.feelsLike !== undefined && <span>Feels {deg(data.feelsLike)}</span>}
                </p>
              </div>
              <current.icon aria-hidden strokeWidth={2} className="size-10 shrink-0 text-ink-3" />
            </div>
            <ChartContainer
              config={chartConfig}
              initialDimension={{ width: 320, height: 96 }}
              className="aspect-auto h-24 w-full"
              aria-label="Hourly temperature"
            >
              <LineChart data={data.hourly} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
                <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={6} interval="equidistantPreserveStart" padding={{ left: 12, right: 12 }} minTickGap={16} />
                <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
                <ChartTooltip cursor={false} content={
                    <ChartTooltipContent
                      formatter={(value) => (
                        <>
                          <span className="flex-1 text-muted-foreground">Temperature</span>
                          <span className="font-medium text-foreground tabular-nums">{deg(Number(value))}</span>
                        </>
                      )}
                    />
                  } />
                <Line
                  dataKey="temperature"
                  type="monotone"
                  stroke="var(--color-temperature)"
                  strokeWidth={2}
                  dot={false}
                  isAnimationActive={!reduce}
                  animationDuration={820}
                />
              </LineChart>
            </ChartContainer>
            <ol className={DAILY_GRID} aria-label="Daily forecast">
              {data.daily.slice(0, 7).map((d, i) => {
                const c = CONDITIONS[d.condition]
                return (
                  <li
                    key={d.day}
                    className={cn(
                      "flex min-w-0 flex-col items-center gap-1.5 rounded-sm py-2 text-caption font-medium",
                      i === 0 && "bg-wash",
                      i >= 5 && DAILY_EXTRA
                    )}
                  >
                    <span className="text-muted-foreground">{d.day}</span>
                    <c.icon aria-label={c.label} strokeWidth={2} className="size-4 text-ink-3" />
                    <span className="flex flex-col items-center leading-tight tabular-nums">
                      <span className="text-foreground">
                        <span className="sr-only">High </span>
                        {deg(d.high)}
                      </span>
                      <span className="text-muted-foreground">
                        <span className="sr-only">Low </span>
                        {deg(d.low)}
                      </span>
                    </span>
                  </li>
                )
              })}
            </ol>
          </>
        )}
      </AnswerCardBody>
      {actions && <AnswerCardFooter>{actions}</AnswerCardFooter>}
    </AnswerCard>
  )
}

export { WeatherCard }
export type { WeatherCardProps, WeatherData, WeatherCondition }
