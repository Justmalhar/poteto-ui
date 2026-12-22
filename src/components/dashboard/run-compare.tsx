"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowLeftRightIcon, ArrowUpIcon, EqualIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { formatDuration } from "@/components/ai/tool-call"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { alignRuns, compareNumbers, partingRow, totals, type CompareDelta, type CompareRow, type CompareRun, type CompareRunStatus, type CompareStep, type CompareStepStatus } from "@/components/dashboard/run-compare-align"
import { COLUMNS, CompareSteps, RunLetter, usd } from "@/components/dashboard/run-compare-steps"

const STATUS: Record<CompareRunStatus, { icon: Status; word: string }> = {
  succeeded: { icon: "done", word: "Finished" },
  failed: { icon: "failed", word: "Failed" },
  running: { icon: "running", word: "Still running" },
}

const METRICS = [
  { key: "cost", label: "Cost", less: "cheaper", more: "more expensive", format: (n: number) => usd.format(n) },
  { key: "seconds", label: "Time", less: "faster", more: "slower", format: formatDuration },
  { key: "tokens", label: "Tokens", less: "fewer", more: "more", format: (n: number) => n.toLocaleString("en-US") },
] as const

function RunHead({ side, run, onOpen }: { side: "a" | "b"; run: CompareRun; onOpen?: (run: CompareRun) => void }) {
  const { icon, word } = STATUS[run.status]
  return (
    <div className="flex min-w-0 flex-col gap-2.5 rounded-md p-3.5 shadow-ring">
      <div className="flex min-w-0 items-center gap-2">
        <RunLetter side={side} />
        <h3 className="min-w-0 flex-1 truncate text-label font-medium">
          {run.label} <span className="font-normal text-muted-foreground">{run.model}</span>
        </h3>
        <span className="flex shrink-0 items-center gap-1.5 text-caption font-medium">
          <StatusIcon aria-hidden status={icon} className="size-3.5" />
          {word}
        </span>
      </div>
      <p className="text-ui font-normal text-pretty">{run.outcome}</p>
      {onOpen && (
        <Button variant="secondary" size="sm" className="mt-auto self-start" onClick={() => onOpen(run)}>
          Open {run.label}
        </Button>
      )}
    </div>
  )
}

function Difference({ delta, metric }: { delta: CompareDelta | null; metric: (typeof METRICS)[number] }) {
  if (!delta) return <p className="text-caption font-medium text-muted-foreground">Nothing to compare</p>
  if (delta.direction === "same" || delta.percent === 0)
    return (
      <p className="flex items-center gap-1 text-caption font-medium text-muted-foreground">
        <EqualIcon aria-hidden className="size-3.5" />
        No real difference
      </p>
    )
  const less = delta.direction === "less"
  const Icon = less ? ArrowDownIcon : ArrowUpIcon
  return (
    <p className={cn("flex items-center gap-1 text-caption font-medium tabular-nums", delta.small && "text-muted-foreground")}>
      <Icon aria-hidden className={cn("size-3.5", !delta.small && less && "text-ok")} />
      B is {delta.percent}% {less ? metric.less : metric.more}
      {delta.small && ", a small difference"}
    </p>
  )
}

// Time and cost of a run that stopped early say little about the run that finished, so they are shown without a winner.
function whyNoWinner(a: CompareRun, b: CompareRun) {
  if (a.status === "running" || b.status === "running") return "Totals so far. No winner until both runs end."
  if (a.status === "failed" && b.status === "failed") return "Neither run finished, so these totals name no winner."
  if (a.status === "failed" || b.status === "failed") return `${a.status === "failed" ? "A" : "B"} did not finish, so these totals name no winner.`
  return null
}

function verdict(a: CompareRun, b: CompareRun) {
  const running = [a, b].filter((r) => r.status === "running")
  if (running.length) return running.length === 2 ? "Both runs are still going" : `${running[0].label} is still running`
  if (a.status !== b.status) return a.status === "failed" ? `${b.label} finished, ${a.label} did not` : `${a.label} finished, ${b.label} did not`
  if (a.status === "failed") return "Neither run finished"
  const [x, y] = [totals(a), totals(b)]
  const cost = compareNumbers(x.cost, y.cost)
  const time = compareNumbers(x.seconds, y.seconds)
  const parts = [
    cost && !cost.small && `cost ${cost.percent}% ${cost.direction}`,
    time && !time.small && `took ${time.percent}% ${time.direction} time`,
  ].filter(Boolean)
  return parts.length ? `Both finished. ${b.label} ${parts.join(" and ")}` : "Both finished, for about the same cost and time"
}

type RunCompareProps = Omit<DashboardPanelProps, "title" | "children"> & {
  /** The run to compare against. */
  a: CompareRun
  /** Differences are read as b against a. */
  b: CompareRun
  title?: React.ReactNode
  /** Adds a button to each run that opens it. */
  onOpenRun?: (run: CompareRun) => void
}

function RunCompare({ a: first, b: second, title = "Compare runs", onOpenRun, state, action, className, ...props }: RunCompareProps) {
  const [swapped, setSwapped] = React.useState(false)
  const [a, b] = swapped ? [second, first] : [first, second]
  const rows = React.useMemo(() => alignRuns(a.steps, b.steps), [a.steps, b.steps])
  const parting = partingRow(rows, a, b)
  const live = a.status === "running" || b.status === "running"
  const count = (type: CompareRow["type"]) => rows.filter((r) => r.type === type).length
  const matched = count("same") + count("changed")
  const summary = [
    `${count("same")} ${count("same") === 1 ? "step is" : "steps are"} the same`,
    count("changed") > 0 && `${count("changed")} ${count("changed") === 1 ? "differs" : "differ"} in input or result`,
    count("other") > 0 && `${count("other")} ${count("other") === 1 ? "has" : "have"} no match${live ? " yet" : ""}`,
  ].filter(Boolean).join(", ") + "."
  const [x, y] = [totals(a), totals(b)]
  const note = whyNoWinner(a, b)

  return (
    <DashboardPanel
      title={title}
      state={state}
      action={
        <>
          {!state && (
            <Button variant="secondary" size="sm" onClick={() => setSwapped(!swapped)}>
              <ArrowLeftRightIcon aria-hidden data-icon="inline-start" />
              Swap
            </Button>
          )}
          {action}
        </>
      }
      className={cn("w-full", className)}
      {...props}
    >
      <div data-slot="run-compare" className="flex min-w-0 flex-col gap-3">
        <div>
          <p aria-live="polite" className="text-heading font-medium text-pretty">{verdict(a, b)}</p>
          <p className="mt-0.5 text-ui font-normal text-pretty text-muted-foreground">
            {matched === 0 ? "They share no steps, so only the outcome and the totals compare." : parting < 0 ? `The same steps${live ? " so far" : ", in the same order"}.` : summary}
          </p>
        </div>
        <div className="grid min-w-0 gap-3 @2xl/panel:grid-cols-2">
          <RunHead side="a" run={a} onOpen={onOpenRun} />
          <RunHead side="b" run={b} onOpen={onOpenRun} />
        </div>
        <div className="flex min-w-0 flex-col gap-3 rounded-md bg-wash-faint p-3.5">
          <dl className="grid min-w-0 gap-x-6 gap-y-4 @lg/panel:grid-cols-3">
            {METRICS.map((metric) => {
              const values = [x[metric.key], y[metric.key]]
              const max = Math.max(...values) || 1
              return (
                <div key={metric.key} className="flex min-w-0 flex-col gap-2">
                  <dt className="text-caption font-medium text-muted-foreground">{metric.label}</dt>
                  {(["a", "b"] as const).map((side, i) => (
                    <dd key={side} className="grid grid-cols-[1.25rem_minmax(0,1fr)_4rem] items-center gap-2">
                      <RunLetter side={side} />
                      <span aria-hidden className="h-2 overflow-hidden rounded-full bg-track">
                        <span className={cn("block h-full rounded-full transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none", side === "a" ? "bg-ink-52" : "bg-foreground")} style={{ width: `${(values[i] / max) * 100}%` }} />
                      </span>
                      <span className="text-end text-ui font-medium tabular-nums">{metric.format(values[i])}</span>
                    </dd>
                  ))}
                  {!note && (
                    <dd>
                      <Difference delta={compareNumbers(values[0], values[1])} metric={metric} />
                    </dd>
                  )}
                </div>
              )
            })}
          </dl>
          {note && <p className="text-caption font-medium text-muted-foreground">{note}</p>}
        </div>
        <CompareSteps key={String(swapped)} a={a} b={b} rows={rows} parting={parting} />
        <div className={cn("grid grid-cols-2 gap-3 px-3 text-caption font-medium text-muted-foreground tabular-nums", COLUMNS)}>
          <p>
            A, {x.steps} steps in {formatDuration(x.seconds)}
          </p>
          <span className="hidden @2xl/panel:block" />
          <p className="text-end @2xl/panel:text-start">
            B, {y.steps} steps in {formatDuration(y.seconds)}
          </p>
        </div>
      </div>
    </DashboardPanel>
  )
}

export { RunCompare }
export type { CompareRun, CompareRunStatus, CompareStep, CompareStepStatus, RunCompareProps }
