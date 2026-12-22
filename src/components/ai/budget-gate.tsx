"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { RunCard, RunCardFooter, RunCardHead, type RunCardProps } from "@/components/ai/run-card"

/** Low and high guess, in whole currency units. */
type CostRange = [low: number, high: number]

type BudgetState =
  | { type: "running" }
  /** The run stopped itself at the limit and waits for a decision. */
  | { type: "paused" }
  | { type: "stopped" }
  | { type: "finished" }

type BudgetDecision = { type: "raise"; limit: number } | { type: "switch" } | { type: "stop" }

type BudgetGateProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  state: BudgetState
  spent: number
  limit: number
  /** What finishing should still cost on top of spent. */
  toFinish?: CostRange
  /** How far the work is, such as "6 of 9 reports written". */
  progress?: string
  /** New limits to offer at the gate, lowest first. */
  raiseTo?: number[]
  /** A model that finishes the job for less. */
  cheaper?: { model: string; toFinish: CostRange; tradeoff?: string }
  /** What the person keeps after stopping here, such as "6 reports and the source list". */
  keeps?: string
  /** The last decision, shown while the run goes on. */
  note?: string
  /** Share of the limit, 0 to 1, where the card starts to warn. */
  warnAt?: number
  /** Runs once the person has picked an option and pressed the button that names it. */
  onDecide?: (decision: BudgetDecision) => void
  currency?: string
}

const formatter = (currency: string) => {
  const format = new Intl.NumberFormat("en-US", { style: "currency", currency })
  return {
    one: (value: number) => format.format(value),
    range: ([low, high]: CostRange) => (low === high ? format.format(high) : `${format.format(low)} to ${format.format(high)}`),
  }
}

// Spent, then the certain and the possible cost of finishing, on one scale with the limit marked across it.
function BudgetBar({ spent, limit, toFinish, label }: { spent: number; limit: number; toFinish?: CostRange; label: string }) {
  const [low, high] = toFinish ?? [0, 0]
  const end = Math.max(limit, spent + high) || 1
  const share = (value: number) => `${(value / end) * 100}%`
  const over = spent + high > limit
  return (
    <div role="img" aria-label={label} className="relative py-1">
      <div className="flex h-2 overflow-hidden rounded-full bg-track">
        <span className="h-full bg-foreground transition-[width] duration-[820ms] ease-fold motion-reduce:transition-none" style={{ width: share(spent) }} />
        <span className="h-full bg-ink-52 transition-[width] duration-[820ms] ease-fold motion-reduce:transition-none" style={{ width: share(low) }} />
        <span className="h-full bg-rule transition-[width] duration-[820ms] ease-fold motion-reduce:transition-none" style={{ width: share(high - low) }} />
      </div>
      {over && (
        <span
          aria-hidden
          className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-warn shadow-[0_0_0_2px_var(--card)] transition-[left] duration-[820ms] ease-fold motion-reduce:transition-none"
          style={{ left: share(limit) }}
        />
      )}
    </div>
  )
}

type Option = { id: string; decision: BudgetDecision; title: string; detail: string; confirm: string }

function optionsOf({ spent, toFinish, raiseTo = [], cheaper, keeps }: BudgetGateProps, money: ReturnType<typeof formatter>): Option[] {
  const options: Option[] = raiseTo.map((limit) => {
    const covers = !toFinish || limit >= spent + toFinish[1] ? "Covers the high estimate" : limit >= spent + toFinish[0] ? "Covers the low estimate only" : "Not enough to finish"
    return { id: `raise-${limit}`, decision: { type: "raise", limit }, title: `Raise the limit to ${money.one(limit)}`, detail: covers, confirm: `Raise to ${money.one(limit)}` }
  })
  if (cheaper) {
    options.push({
      id: "switch",
      decision: { type: "switch" },
      title: `Finish with ${cheaper.model}`,
      detail: `${money.range(cheaper.toFinish)} more. ${cheaper.tradeoff ?? ""}`.trim(),
      confirm: `Finish with ${cheaper.model}`,
    })
  }
  options.push({ id: "stop", decision: { type: "stop" }, title: "Stop here", detail: keeps ? `You keep ${keeps}` : "You keep what is done so far", confirm: "Stop the run" })
  return options
}

function BudgetGate(props: BudgetGateProps) {
  const { state, spent, limit, toFinish, progress, raiseTo, cheaper, keeps, note, warnAt = 0.8, onDecide, currency = "USD", className, ...rest } = props
  const money = formatter(currency)
  const options = optionsOf({ ...props, raiseTo, cheaper, keeps }, money)
  const [picked, setPicked] = React.useState(options[0].id)
  const choice = options.find((option) => option.id === picked) ?? options[0]
  const id = React.useId()

  const tight = toFinish ? spent + toFinish[1] > limit : spent >= limit * warnAt
  const near = state.type === "running" && (spent >= limit * warnAt || (toFinish !== undefined && spent + toFinish[0] > limit))
  const finish = toFinish && `${money.range(toFinish)} more to finish`

  const head: Record<BudgetState["type"], { status: Status; title: string; detail?: string }> = {
    running: near
      ? { status: "warning", title: spent >= limit * warnAt ? "Close to the limit" : "Likely to pass the limit", detail: tight ? `This run will pause at ${money.one(limit)} and ask you.` : "It should finish inside the limit." }
      : { status: "running", title: "On budget", detail: progress },
    paused: { status: "waiting", title: `Paused at your ${money.one(limit)} limit`, detail: progress ? `${progress}. Nothing more is spent until you choose.` : "Nothing more is spent until you choose." },
    stopped: { status: "cancelled", title: `Stopped at ${money.one(spent)}`, detail: keeps ? `You kept ${keeps}.` : progress },
    finished: { status: "done", title: `Finished for ${money.one(spent)}`, detail: `${money.one(Math.max(0, limit - spent))} under the limit` },
  }
  const { status, title, detail } = head[state.type]
  const live = state.type === "running" || state.type === "paused"

  return (
    <RunCard
      data-slot="budget-gate"
      data-state={state.type}
      aria-label="Run budget"
      morph
      announce={state.type === "running" && !near ? "" : `${title}. ${detail ?? ""}`}
      className={className}
      {...rest}
    >
      <RunCardHead icon={<StatusIcon aria-hidden status={status} />} title={title} detail={detail} />
      {live && (
        <div className="flex flex-col gap-1 pt-1 pr-2 pb-2 pl-8.5">
          <BudgetBar
            spent={spent}
            limit={limit}
            toFinish={toFinish}
            label={`${money.one(spent)} spent of ${money.one(limit)}${finish ? `, ${finish}` : ""}`}
          />
          <div className="flex flex-wrap justify-between gap-x-3 text-caption text-muted-foreground tabular-nums">
            <span>
              <span className="text-foreground">{money.one(spent)}</span> of {money.one(limit)}
            </span>
            {finish && <span>{finish}</span>}
          </div>
          {note && state.type === "running" && (
            <p className="flex items-center gap-1.5 pt-1 text-caption font-normal text-muted-foreground">
              <CheckIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
              {note}
            </p>
          )}
        </div>
      )}
      {state.type === "paused" && onDecide && (
        <>
          <RadioGroup aria-label="What to do next" value={choice.id} onValueChange={(value) => setPicked(String(value))} className="gap-0.5">
            {options.map((option) => (
              <label
                key={option.id}
                htmlFor={`${id}-${option.id}`}
                className={cn(
                  "flex min-h-11 cursor-pointer items-start gap-2.5 rounded-sm px-2 py-1.5 transition-colors duration-[160ms] hover:bg-wash-faint motion-reduce:transition-none",
                  option.id === choice.id && "bg-wash hover:bg-wash"
                )}
              >
                <RadioGroupItem id={`${id}-${option.id}`} value={option.id} aria-describedby={`${id}-${option.id}-detail`} className="-mx-px" />
                <span className="min-w-0 flex-1">
                  <span className="block text-ui font-medium wrap-break-word text-foreground tabular-nums">{option.title}</span>
                  <span id={`${id}-${option.id}-detail`} className="mt-0.5 block text-caption font-normal text-pretty text-muted-foreground tabular-nums">
                    {option.detail}
                  </span>
                </span>
              </label>
            ))}
          </RadioGroup>
          <RunCardFooter>
            <Button size="sm" onClick={() => onDecide(choice.decision)} className="tabular-nums">
              {choice.confirm}
            </Button>
          </RunCardFooter>
        </>
      )}
    </RunCard>
  )
}

export { BudgetGate }
export type { BudgetGateProps, BudgetState, BudgetDecision, CostRange }
