"use client"

import * as React from "react"
import { Area, CartesianGrid, ComposedChart, Line, XAxis, YAxis } from "recharts"
import { BookmarkIcon, MessageCircleQuestionIcon, RotateCcwIcon, SlidersHorizontalIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { Slider } from "@/components/ui/slider"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardDelta,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type ScenarioInput = {
  id: string
  label: string
  /** What the baseline uses. */
  value: number
  min: number
  max: number
  step?: number
  format?: Intl.NumberFormatOptions
  /** Whether the number was read somewhere or made up, and one sentence on where it comes from. */
  basis: { type: "known" | "guess"; text: string }
  /** What has been seen so far. Outside of it the card warns that the forecast is a rough sketch. */
  seen?: [number, number]
}

type ScenarioPoint = { label: string; value: number; low: number; high: number }
type ScenarioForecast = { points: ScenarioPoint[] }
type ScenarioValues = Record<string, number>
type ScenarioPreset = { id: string; name: string; values: ScenarioValues }

/** Mirrors a forecast tool output. */
type ScenarioData = {
  title: string
  source?: string
  /** What the last point is, such as "a month by December 2027". */
  measure: string
  format?: Intl.NumberFormatOptions
  /** "lower" for a cost. Then a rise is not shown as good news. */
  better?: "higher" | "lower"
  inputs: ScenarioInput[]
  /** The forecast for the values above. */
  baseline: ScenarioForecast
}

type ScenarioAnswerProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: ScenarioData
    /** Your model. Returns the forecast or a promise of it, or null when there is not enough data for these values. */
    calculate: (values: ScenarioValues) => ScenarioForecast | null | Promise<ScenarioForecast | null>
    /** Saved sets of values, shown as tabs after the baseline. */
    scenarios?: ScenarioPreset[]
    /** Starts from other values than the baseline. Pass their forecast too. */
    defaultScenario?: { values: ScenarioValues; forecast: ScenarioForecast }
    onSave?: (values: ScenarioValues, forecast: ScenarioForecast) => void
    /** Ask the model why the forecast moved. */
    onExplain?: (values: ScenarioValues, forecast: ScenarioForecast) => void
    /** The model's answer. It goes away when an input moves again. */
    explanation?: string
    actions?: React.ReactNode
  }

type Result = { type: "ready" } | { type: "pending" } | { type: "empty" } | { type: "failed" }

const BASELINE = "baseline"
const same = (a: ScenarioValues, b: ScenarioValues) => Object.keys(a).every((key) => Math.abs(a[key] - (b[key] ?? a[key])) < 1e-9)

function roundTicks(low: number, high: number) {
  const raw = (high - low || Math.abs(high) || 1) / 4
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = ([1, 2, 2.5, 5].find((size) => size * power >= raw) ?? 10) * power
  const first = Math.floor(low / step)
  return Array.from({ length: Math.ceil(high / step) - first + 1 }, (_, i) => (first + i) * step)
}

type ChartRow = ScenarioPoint & { band: [number, number]; base: number }

function ForecastChart({ data, forecast, changed, rough, faded, summary }: { data: ScenarioData; forecast: ScenarioForecast; changed: boolean; rough: boolean; faded: boolean; summary: string }) {
  const full = new Intl.NumberFormat("en-US", data.format)
  const short = new Intl.NumberFormat("en-US", { ...data.format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 })
  const rows: ChartRow[] = forecast.points.map((point, i) => ({ ...point, band: [point.low, point.high], base: data.baseline.points[i]?.value ?? point.value }))
  // The scale leaves room around the baseline and holds still inside it, or a bigger forecast would look the same as a small one.
  const base = data.baseline.points
  const lows = [...base.map((point) => point.low * (point.low > 0 ? 0.75 : 1.25)), ...forecast.points.map((point) => point.low)]
  const highs = [...base.map((point) => point.high * (point.high > 0 ? 1.25 : 0.75)), ...forecast.points.map((point) => point.high)]
  const ticks = roundTicks(Math.min(...lows), Math.max(...highs))

  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <ChartContainer
        config={{}}
        aria-label={summary}
        initialDimension={{ width: 520, height: 208 }}
        className={cn("aspect-auto h-52 w-full transition-opacity duration-[220ms] motion-reduce:transition-none", faded && "opacity-50")}
      >
        <ComposedChart data={rows} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={16} />
          <YAxis domain={[ticks[0], ticks[ticks.length - 1]]} ticks={ticks} tickLine={false} axisLine={false} width={48} tickMargin={4} tickFormatter={(value: number) => short.format(value)} />
          <ChartTooltip
            cursor={{ stroke: "var(--border)" }}
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as ChartRow | undefined
              if (!active || !row) return null
              return (
                <div className="flex min-w-36 flex-col gap-1 rounded-sm bg-popover p-2.5 text-caption font-medium shadow-float [--card:var(--popover)]">
                  <p className="text-muted-foreground">{row.label}</p>
                  <p className="text-ui tabular-nums">{full.format(row.value)}</p>
                  <p className="text-muted-foreground tabular-nums">{full.format(row.low)} to {full.format(row.high)}</p>
                  {changed && <p className="text-muted-foreground tabular-nums">Baseline {full.format(row.base)}</p>}
                </div>
              )
            }}
          />
          <Area dataKey="band" type="monotone" stroke={rough ? "var(--chart-1)" : "none"} strokeOpacity={0.5} strokeDasharray="3 4" fill="var(--chart-1)" fillOpacity={rough ? 0.07 : 0.14} isAnimationActive={false} activeDot={false} />
          {changed && <Line dataKey="base" type="monotone" stroke="var(--color-ink-52)" strokeWidth={1.5} strokeDasharray="5 4" dot={false} activeDot={false} isAnimationActive={false} />}
          <Line dataKey="value" type="monotone" stroke="var(--chart-1)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
        </ComposedChart>
      </ChartContainer>
      <figcaption className="flex flex-wrap gap-x-4 gap-y-1 text-caption font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5"><span aria-hidden className="h-0.5 w-4 rounded-full bg-chart-1" />{changed ? "With your changes" : "Baseline"}</span>
        <span className="flex items-center gap-1.5"><span aria-hidden className="h-2.5 w-4 rounded-dot bg-chart-1/20" />{rough ? "Rough range" : "Likely range"}</span>
        {changed && <span className="flex items-center gap-1.5"><span aria-hidden className="w-4 border-t-[1.5px] border-dashed border-ink-52" />Baseline</span>}
      </figcaption>
    </figure>
  )
}

type InputRowProps = { input: ScenarioInput; value: number; onChange: (value: number) => void; onSettle: () => void }

function InputRow({ input, value, onChange, onSettle }: InputRowProps) {
  const id = React.useId()
  const row = React.useRef<HTMLLIElement>(null)
  const format = new Intl.NumberFormat("en-US", input.format)
  const moved = Math.abs(value - input.value) > 1e-9
  const outside = input.seen && (value < input.seen[0] || value > input.seen[1])
  return (
    <li ref={row} className="flex min-w-0 flex-col gap-1">
      <div className="flex min-h-7 min-w-0 items-center gap-1.5">
        <span id={id} className="min-w-0 flex-1 text-ui font-medium">{input.label}</span>
        {moved && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className="text-ink-3 hover:text-foreground"
            aria-label={`Put ${input.label} back to ${format.format(input.value)}`}
            onClick={() => {
              onChange(input.value)
              onSettle()
              row.current?.querySelector<HTMLElement>("input[type=range]")?.focus()
            }}
          >
            <RotateCcwIcon aria-hidden />
          </Button>
        )}
        <span className="shrink-0 text-ui font-medium tabular-nums">{format.format(value)}</span>
      </div>
      <Slider
        aria-labelledby={id}
        value={value}
        min={input.min}
        max={input.max}
        step={input.step}
        getAriaValueText={(_, next) => `${format.format(next)}, ${moved ? "your value" : input.basis.type === "guess" ? "a guess" : "known"}`}
        onValueChange={(next) => onChange(Array.isArray(next) ? next[0] : (next as number))}
        onValueCommitted={onSettle}
      />
      <p className="mt-0.5 flex min-w-0 items-start gap-1.5 text-caption/[18px] font-medium text-pretty text-muted-foreground">
        <Badge variant={input.basis.type === "guess" && !moved ? "warn" : "wash"} className="h-[18px] px-1.5">{moved ? "Yours" : input.basis.type === "guess" ? "Guess" : "Known"}</Badge>
        <span className="min-w-0">{moved ? `The baseline uses ${format.format(input.value)}, ${input.basis.type === "guess" ? "a guess" : "a known number"}.` : input.basis.text}</span>
      </p>
      {outside && input.seen && (
        <p className="flex items-start gap-1.5 text-caption font-medium">
          <TriangleAlertIcon aria-hidden className="mt-0.5 size-3 shrink-0 text-warn" />
          <span className="min-w-0">Outside what you have had so far, {format.format(input.seen[0])} to {format.format(input.seen[1])}.</span>
        </p>
      )}
    </li>
  )
}

function ScenarioSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-8 w-44 rounded-xs" />
      <Skeleton className="h-52 w-full rounded-sm" />
      <div className="grid gap-4 @lg/answer-card:grid-cols-2">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-sm" />)}
      </div>
    </div>
  )
}

function ScenarioAnswer(props: ScenarioAnswerProps) {
  return <ScenarioContent key={props.data?.title} {...props} />
}

function ScenarioContent({ data, calculate, scenarios = [], defaultScenario, onSave, onExplain, explanation, actions, state = "ready", ...props }: ScenarioAnswerProps) {
  const start = Object.fromEntries((data?.inputs ?? []).map((input) => [input.id, input.value]))
  const [values, setValues] = React.useState<ScenarioValues>(() => ({ ...start, ...defaultScenario?.values }))
  const [forecast, setForecast] = React.useState(defaultScenario?.forecast ?? data?.baseline)
  const [result, setResult] = React.useState<Result>({ type: "ready" })
  const [asked, setAsked] = React.useState<ScenarioValues>()
  const [spoken, setSpoken] = React.useState("")
  const request = React.useRef(0)
  // The newest answer, for an announcement made in the same event that asked for it.
  const latest = React.useRef(forecast)

  const number = new Intl.NumberFormat("en-US", data?.format)
  const say = (next: ScenarioForecast | undefined) => {
    const last = next?.points.at(-1)
    if (last && data) setSpoken(`${number.format(last.value)} ${data.measure}, between ${number.format(last.low)} and ${number.format(last.high)}`)
  }

  const run = async (next: ScenarioValues) => {
    setValues(next)
    const id = ++request.current
    const settle = (answer: ScenarioForecast | null) => {
      if (answer) {
        latest.current = answer
        setForecast(answer)
      }
      setResult({ type: answer ? "ready" : "empty" })
      if (!answer) setSpoken("There is not enough data for these values.")
    }
    try {
      const answer = calculate(next)
      if (!(answer instanceof Promise)) return settle(answer)
      setResult({ type: "pending" })
      const late = await answer
      // A slow answer to an older question must not replace a newer one.
      if (id !== request.current) return
      settle(late)
      if (late) say(late)
    } catch {
      if (id !== request.current) return
      setResult({ type: "failed" })
      setSpoken("The forecast could not be worked out.")
    }
  }

  const changed = !same(start, values)
  const last = forecast?.points.at(-1)
  const base = data?.baseline.points.at(-1)
  const rough = (data?.inputs ?? []).some((input) => input.seen && (values[input.id] < input.seen[0] || values[input.id] > input.seen[1]))
  const guesses = (data?.inputs ?? []).filter((input) => input.basis.type === "guess").length
  const total = data?.inputs.length ?? 0
  const behind = result.type !== "ready"
  const difference = last && base ? last.value - base.value : 0
  const presets = [{ id: BASELINE, name: "Baseline", values: start }, ...scenarios]
  const active = presets.find((preset) => same({ ...start, ...preset.values }, values))?.id
  const shown = asked && same(asked, values) ? explanation : undefined

  const summary = last && data ? `${data.title}: ${number.format(last.value)} ${data.measure}, between ${number.format(last.low)} and ${number.format(last.high)}` : ""

  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} aria-busy={result.type === "pending" || undefined} {...props}>
      <AnswerCardHeader
        icon={<SlidersHorizontalIcon />}
        title={data?.title ?? "Forecast"}
        source={data ? (guesses === 0 ? (data.source ?? "Forecast") : `${guesses} of ${total} inputs ${guesses === 1 ? "is a guess" : "are guesses"}`) : "Forecast"}
      />
      <AnswerCardBody skeleton={<ScenarioSkeleton />}>
        {data && forecast && last && (
          <>
            {scenarios.length > 0 && (
              <ToggleGroup
                variant="outline"
                size="sm"
                spacing={1.5}
                aria-label="Scenario"
                value={active ? [active] : []}
                onValueChange={(next: string[]) => {
                  const preset = presets.find((other) => other.id === next[0])
                  if (preset) void run({ ...start, ...preset.values })
                }}
                className="flex-wrap"
              >
                {presets.map((preset) => <ToggleGroupItem key={preset.id} value={preset.id}>{preset.name}</ToggleGroupItem>)}
              </ToggleGroup>
            )}
            <div className="flex min-w-0 flex-col gap-1">
              <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1 transition-opacity duration-[220ms] motion-reduce:transition-none", behind && "opacity-50")}>
                <NumberTicker value={last.value} format={data.format} className="text-figure font-medium" />
                {changed && (
                  <AnswerCardDelta
                    value={difference}
                    format={(value) => (value === 0 ? "Same as the baseline" : `${number.format(value)} ${difference > 0 ? "above" : "below"} the baseline`)}
                    pill
                    className={cn("self-center", data.better === "lower" && "text-foreground data-[direction=down]:bg-wash data-[direction=up]:bg-wash")}
                  />
                )}
                <span className="text-caption font-medium text-muted-foreground">{data.measure}</span>
              </div>
              <p className="text-ui font-normal text-ink-2 tabular-nums">
                {result.type === "pending" ? "Working it out again"
                  : result.type === "empty" ? "There is not enough data for these values. The numbers here are from before."
                  : result.type === "failed" ? "The forecast could not be worked out. The numbers here are from before."
                  : `${rough ? "A rough sketch: somewhere" : "Most likely"} between ${number.format(last.low)} and ${number.format(last.high)}.`}
              </p>
            </div>
            <ForecastChart data={data} forecast={forecast} changed={changed} rough={rough} faded={behind} summary={summary} />
            {shown && <p className="rounded-sm bg-wash-faint p-3 text-ui/5 font-normal text-pretty animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">{shown}</p>}
            <ul aria-label="Inputs" className="grid min-w-0 gap-x-8 gap-y-4 border-t border-border pt-4 @lg/answer-card:grid-cols-2">
              {data.inputs.map((input) => (
                <InputRow key={input.id} input={input} value={values[input.id]} onChange={(value) => void run({ ...values, [input.id]: value })} onSettle={() => say(latest.current)} />
              ))}
            </ul>
          </>
        )}
        <span role="status" className="sr-only">{spoken}</span>
        <span role="status" className="sr-only">{shown}</span>
      </AnswerCardBody>
      {(onSave || onExplain || changed || actions) && (
        <AnswerCardFooter>
          {result.type === "failed" && <AnswerCardAction variant="default" onClick={() => void run(values)}>Try again</AnswerCardAction>}
          {onExplain && (
            <AnswerCardAction
              aria-disabled={!changed || behind || undefined}
              className="aria-disabled:opacity-50"
              onClick={() => {
                if (!changed || behind) return
                setAsked(values)
                if (forecast) onExplain(values, forecast)
              }}
            >
              <MessageCircleQuestionIcon data-icon="inline-start" aria-hidden />
              Explain the change
            </AnswerCardAction>
          )}
          {onSave && (
            <AnswerCardAction aria-disabled={active !== undefined || behind || undefined} className="aria-disabled:opacity-50" onClick={() => active === undefined && !behind && forecast && onSave(values, forecast)}>
              <BookmarkIcon data-icon="inline-start" aria-hidden />
              {active !== undefined && active !== BASELINE ? "Saved" : "Save this one"}
            </AnswerCardAction>
          )}
          {changed && scenarios.length === 0 && (
            <AnswerCardAction
              onClick={(event) => {
                // The button leaves once everything is back, so the first input takes the focus.
                event.currentTarget.closest("section")?.querySelector<HTMLElement>("input[type=range]")?.focus({ preventScroll: true })
                void run(start)
              }}
            >
              Start over
            </AnswerCardAction>
          )}
          {actions}
        </AnswerCardFooter>
      )}
    </AnswerCard>
  )
}

export { ScenarioAnswer }
export type { ScenarioAnswerProps, ScenarioData, ScenarioInput, ScenarioForecast, ScenarioPoint, ScenarioPreset, ScenarioValues }
