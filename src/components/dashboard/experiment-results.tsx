"use client"

import * as React from "react"
import { CircleCheckBigIcon, CircleEqualIcon, CircleXIcon, HourglassIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { StatusIcon } from "@/components/ui/status-icon"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { effectOf, guardrailOf, verdictOf, type Effect, type Experiment, type ExperimentGroup, type ExperimentGuardrail, type ExperimentRange, type ExperimentVariant, type Verdict } from "@/components/dashboard/experiment-results-model"

type ExperimentResultsProps = Omit<DashboardPanelProps, "title" | "children"> &
  Experiment & {
    title: React.ReactNode
    /** What the test measures, such as "Chats solved without a person". */
    metric: string
    /** How a rate is written. Percentages compare in points. */
    format?: Intl.NumberFormatOptions
    /** How sure the ranges are, as a share. Say what your statistics job used. */
    confidence?: number
    /** What was decided, such as "Shipped to everyone on 14 October". Replaces the buttons. */
    decision?: string
    onShip?: (id: string) => void
    /** Ends the test and leaves the control in place. */
    onKeep?: () => void
  }

const PERCENT: Intl.NumberFormatOptions = { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 }
const plain = new Intl.NumberFormat("en-US")
const wholePercent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
const signedPercent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0, signDisplay: "exceptZero" })

const EFFECT: Record<Effect, { word: string; bar: string; dot: string }> = {
  better: { word: "Better", bar: "bg-ok", dot: "bg-ok" },
  worse: { word: "Worse", bar: "bg-destructive", dot: "bg-destructive" },
  unclear: { word: "Could go either way", bar: "bg-ink-36", dot: "bg-ink-64" },
  early: { word: "Too early to say", bar: "bg-[repeating-linear-gradient(90deg,var(--color-ink-36)_0_4px,transparent_4px_7px)]", dot: "hidden" },
}
const VERDICT = {
  early: { Icon: HourglassIcon, tone: "bg-wash-faint", icon: "text-ink-3" },
  win: { Icon: CircleCheckBigIcon, tone: "bg-[color-mix(in_srgb,var(--pt-ok)_10%,var(--card))]", icon: "text-ok" },
  held: { Icon: TriangleAlertIcon, tone: "bg-[color-mix(in_srgb,var(--pt-warn)_12%,var(--card))]", icon: "text-warn" },
  tie: { Icon: CircleEqualIcon, tone: "bg-wash-faint", icon: "text-ink-3" },
  loss: { Icon: CircleXIcon, tone: "bg-wash-faint", icon: "text-destructive" },
}

const list = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`)

/** Writes a difference in the unit of the metric. Percentages become points, since "4% more" of a percentage misleads. */
function useDifference(format: Intl.NumberFormatOptions) {
  return React.useMemo(() => {
    const percent = format.style === "percent"
    const digits = { maximumFractionDigits: 1, ...(percent ? { minimumFractionDigits: 1 } : format) }
    const signed = new Intl.NumberFormat("en-US", { ...digits, signDisplay: "exceptZero" })
    const bare = new Intl.NumberFormat("en-US", digits)
    const scale = percent ? 100 : 1
    const unit = percent ? " points" : ""
    return {
      signed: (value: number) => signed.format(value * scale),
      size: (value: number) => `${bare.format(Math.abs(value * scale))}${unit}`,
      range: ({ low, high }: ExperimentRange) => `${signed.format(low * scale)} to ${signed.format(high * scale)}${unit}`,
    }
  }, [format])
}

function guardrailWords(guardrail: ExperimentGuardrail, control: string, variant: string) {
  const { change } = guardrailOf(guardrail, control, variant)
  if (!Number.isFinite(change)) return `${guardrail.label} was zero before, and is not now.`
  return `${guardrail.label} is ${change > 0 ? "up" : "down"} ${wholePercent.format(Math.abs(change))}, past the ${wholePercent.format(guardrail.limit)} limit.`
}

/** The verdict in two lines a person can act on. */
function words(verdict: Verdict, { control, variants, better, guardrails }: Experiment, difference: ReturnType<typeof useDifference>) {
  const { variant, broken, worseGroups } = verdict
  if (verdict.kind === "early") return { title: "Not enough answers yet", detail: `About ${plain.format(verdict.missing)} more are needed before anyone can say. The ranges below will still move.` }
  if (verdict.kind === "loss") return { title: `Keep ${control.name}`, detail: variants.length === 1 ? `${variants[0].name} did worse.` : "Every variant did worse." }
  if (verdict.kind === "tie") {
    const most = Math.max(...variants.map((one) => (better === "lower" ? -one.range.low : one.range.high)))
    return { title: "No real difference", detail: `No variant beats ${control.name}. If one is better at all, it is by less than ${difference.size(most)}. Choose on cost, or keep what you have.` }
  }
  const gain = `${difference.size(variant!.range.diff)} ${variant!.range.diff > 0 ? "higher" : "lower"} than ${control.name}`
  if (verdict.kind === "win") return { title: `${variant!.name} is better`, detail: `It scores ${gain}${guardrails?.length ? " and stays inside every guardrail" : ""}.${verdict.passedOver ? ` ${verdict.passedOver.name} gained more, but at a price you ruled out.` : ""}` }
  const groups = list(worseGroups.map((group) => group.name))
  const title = broken.length ? `${variant!.name} is better, but breaks ${broken.length === 1 ? "a guardrail" : `${broken.length} guardrails`}` : `${variant!.name} is better overall, but worse for ${groups}`
  return { title, detail: [`It scores ${gain}.`, ...broken.map((one) => guardrailWords(one, control.id, variant!.id)), broken.length && groups && `It also got worse for ${groups}.`, !broken.length && `Ship it to everyone else, or find out what went wrong for ${groups} first.`].filter(Boolean).join(" ") }
}

type RangeRowProps = {
  name: string
  detail: React.ReactNode
  range: ExperimentRange
  effect: Effect
  reach: number
  difference: ReturnType<typeof useDifference>
}

// Better is always drawn to the right, so the eye never has to check which way is good.
function RangeRow({ name, detail, range, effect, early = EFFECT.early.word, reach, flip, difference }: RangeRowProps & { flip: boolean; early?: string }) {
  const at = (value: number) => 50 + ((flip ? -value : value) / reach) * 50
  const from = Math.min(at(range.low), at(range.high))
  const to = Math.max(at(range.low), at(range.high))
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-2.5 @lg/panel:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_9.5rem]">
      <div className="min-w-0">
        <p className="truncate text-ui font-medium">{name}</p>
        <p className="truncate text-caption text-muted-foreground tabular-nums">{detail}</p>
      </div>
      <div className="text-right @lg/panel:order-last">
        <p className="text-ui font-medium tabular-nums">{effect === "early" ? early : `${difference.signed(range.diff)}, ${effect === "unclear" ? "unclear" : EFFECT[effect].word.toLowerCase()}`}</p>
        <p className="text-caption text-muted-foreground tabular-nums">{difference.range(range)}</p>
      </div>
      <div aria-hidden className="relative col-span-2 h-6 rounded-xs bg-wash-faint @lg/panel:col-span-1 @lg/panel:h-8">
        <span className="absolute inset-y-0 left-1/2 w-px bg-ink-36" />
        <span style={{ left: `${from}%`, width: `${to - from}%` }} className={cn("absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full transition-[left,width] duration-[420ms] ease-out-soft motion-reduce:transition-none", EFFECT[effect].bar, effect !== "early" && "opacity-45")} />
        <span style={{ left: `${at(range.diff)}%` }} className={cn("absolute top-1/2 size-3 -translate-1/2 rounded-full shadow-[0_0_0_2px_var(--card)] transition-[left] duration-[420ms] ease-out-soft motion-reduce:transition-none", EFFECT[effect].dot)} />
      </div>
    </li>
  )
}

const reachOf = (ranges: ExperimentRange[]) => Math.max(...ranges.flatMap((range) => [Math.abs(range.low), Math.abs(range.high)]), 1e-9) * 1.12

function Section({ title, note, className, children }: { title: string; note: string; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("border-t border-border pt-3.5", className)}>
      <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h3 className="text-ui font-medium">{title}</h3>
        <p className="text-caption text-muted-foreground">{note}</p>
      </div>
      {children}
    </section>
  )
}

function ExperimentResults({
  title,
  metric,
  format = PERCENT,
  confidence = 0.95,
  decision,
  onShip,
  onKeep,
  control,
  variants,
  needed,
  better = "higher",
  guardrails = [],
  groups = [],
  groupNeeded = 200,
  ...props
}: ExperimentResultsProps) {
  const experiment = { control, variants, needed, better, guardrails, groups, groupNeeded }
  const verdict = verdictOf(experiment)
  const [picked, setPicked] = React.useState<string | null>(null)
  const actions = React.useRef<HTMLDivElement>(null)
  const difference = useDifference(format)
  const rate = new Intl.NumberFormat("en-US", format)
  const early = verdict.kind === "early"
  const shown = variants.find((variant) => variant.id === picked) ?? verdict.variant ?? variants[0]
  const { title: headline, detail } = words(verdict, experiment, difference)
  const { Icon, tone, icon } = VERDICT[verdict.kind]
  const flip = better === "lower"
  const reach = reachOf(variants.map((variant) => variant.range))
  const least = Math.min(control.answers, ...variants.map((variant) => variant.answers))
  const measured = shown ? groups.filter((group) => group.ranges[shown.id]) : []
  const decide = (act: () => void) => {
    actions.current?.focus({ preventScroll: true })
    act()
  }

  return (
    <DashboardPanel title={title} {...props}>
      <div ref={actions} tabIndex={-1} className={cn("flex flex-col gap-3 rounded-md p-4 outline-none transition-colors duration-[260ms] motion-reduce:transition-none", tone)}>
        <div className="flex items-start gap-3">
          <Icon aria-hidden className={cn("mt-[3px] size-5 shrink-0", icon)} />
          <div role="status" className="min-w-0 flex-1">
            <p className="text-heading font-medium text-pretty">{headline}</p>
            <p className="mt-1 text-label font-normal text-pretty tabular-nums">{detail}</p>
          </div>
        </div>
        {early && (
          <Progress value={(Math.min(least, needed) / needed) * 100} aria-label="Answers collected" className="pl-8">
            <ProgressLabel className="font-normal">Answers per variant</ProgressLabel>
            <ProgressValue>{() => `${plain.format(least)} of ${plain.format(needed)}`}</ProgressValue>
          </Progress>
        )}
        {decision ? (
          <p className="pl-8 text-ui font-medium">{decision}</p>
        ) : (
          (onShip || onKeep) && (
            <div className="flex flex-wrap gap-2 pl-8 empty:hidden @max-sm/panel:pl-0">
              {onShip && verdict.kind === "win" && <Button size="sm" onClick={() => decide(() => onShip(verdict.variant!.id))}>Ship {verdict.variant!.name}</Button>}
              {onKeep && <Button size="sm" variant={verdict.kind === "win" || early ? "ghost" : "default"} onClick={() => decide(onKeep)}>{early ? "Stop the test" : `Keep ${control.name}`}</Button>}
              {onShip && verdict.kind === "held" && <Button size="sm" variant="ghost" onClick={() => decide(() => onShip(verdict.variant!.id))}>Ship {verdict.variant!.name} anyway</Button>}
            </div>
          )
        )}
      </div>

      <section aria-label={metric}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 pt-1">
          <h3 className="text-ui font-medium">{metric}</h3>
          <p className="text-caption text-muted-foreground tabular-nums">Bars are {wholePercent.format(confidence)} ranges. Worse is left, better is right</p>
        </div>
        <ul className="mt-1 flex flex-col">
          <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 py-2 @lg/panel:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_9.5rem]">
            <div className="min-w-0">
              <p className="truncate text-ui font-medium">{control.name}</p>
              <p className="truncate text-caption text-muted-foreground tabular-nums">{rate.format(control.rate)} of {plain.format(control.answers)}</p>
            </div>
            <p aria-hidden className="hidden text-center text-caption text-muted-foreground @lg/panel:block">Same as {control.name}</p>
            <p className="text-right text-ui text-muted-foreground">In use now</p>
          </li>
          {variants.map((variant) => (
            <RangeRow
              key={variant.id}
              name={variant.name}
              detail={`${rate.format(variant.rate)} of ${plain.format(variant.answers)}`}
              range={variant.range}
              effect={effectOf(variant.range, !early, better)}
              {...{ reach, flip, difference }}
            />
          ))}
        </ul>
      </section>

      {shown && (guardrails.length > 0 || measured.length > 0) && (
        <div className="group/closer flex flex-col gap-3">
          {variants.length > 1 && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border pt-3.5">
              <span className="text-ui text-muted-foreground">Look closer at</span>
              <ToggleGroup aria-label="Look closer at" size="sm" value={[shown.id]} onValueChange={(next) => next[0] && setPicked(next[0] as string)}>
                {variants.map((variant) => <ToggleGroupItem key={variant.id} value={variant.id}>{variant.name}</ToggleGroupItem>)}
              </ToggleGroup>
            </div>
          )}
          {guardrails.length > 0 && <Guardrails {...{ guardrails, control: control.id, shown, early }} />}
          {measured.length > 0 && <Groups groups={measured} {...{ shown, better, flip, early, groupNeeded, difference }} />}
        </div>
      )}
    </DashboardPanel>
  )
}

function Guardrails({ guardrails, control, shown, early }: { guardrails: ExperimentGuardrail[]; control: string; shown: ExperimentVariant; early: boolean }) {
  return (
    <Section className="group-has-[[data-slot=toggle-group]]/closer:border-0 group-has-[[data-slot=toggle-group]]/closer:pt-0" title="Guardrails" note="Each may only get worse by its limit">
      <ul>
        {guardrails.map((guardrail) => {
          const { change, broken } = guardrailOf(guardrail, control, shown.id)
          const number = new Intl.NumberFormat("en-US", guardrail.format)
          return (
            <li key={guardrail.id} className="grid grid-cols-[1rem_minmax(0,1fr)_auto] items-start gap-x-2.5 py-2">
              <StatusIcon aria-hidden status={early ? "queued" : broken ? "failed" : "done"} className="mt-px size-4" />
              <div className="min-w-0">
                <p className="text-ui font-medium">{guardrail.label}</p>
                <p className="text-caption text-muted-foreground tabular-nums">{number.format(guardrail.values[control])} before, {number.format(guardrail.values[shown.id])} with {shown.name}</p>
              </div>
              <div className="text-right">
                <p className="text-ui font-medium tabular-nums">{!change ? "Same" : Number.isFinite(change) ? signedPercent.format(change) : "Was zero"}</p>
                <p className={cn("text-caption tabular-nums", broken && !early ? "text-destructive-ink" : "text-muted-foreground")}>{!early && !broken && (guardrail.worse === "lower" ? change > 0 : change < 0) ? "Improved" : `${early ? "Limit is" : broken ? "Over the limit of" : "Within"} ${wholePercent.format(guardrail.limit)}`}</p>
              </div>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}

type GroupsProps = { groups: ExperimentGroup[]; shown: ExperimentVariant; better: "higher" | "lower"; flip: boolean; early: boolean; groupNeeded: number; difference: ReturnType<typeof useDifference> }

function Groups({ groups, shown, better, flip, early, groupNeeded, difference }: GroupsProps) {
  const reach = reachOf(groups.map((group) => group.ranges[shown.id]))
  return (
    <Section title="By group" note="Smaller groups have wider ranges">
      <ul>
        {groups.map((group) => {
          const answers = group.answers[shown.id] ?? 0
          return <RangeRow key={group.id} name={group.name} detail={`${plain.format(answers)} answers`} range={group.ranges[shown.id]} effect={effectOf(group.ranges[shown.id], !early && answers >= groupNeeded, better)} early={early ? undefined : "Too few answers"} {...{ reach, flip, difference }} />
        })}
      </ul>
    </Section>
  )
}

export { ExperimentResults }
export type { ExperimentResultsProps }
