"use client"

import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type FunnelReason = { reason: string; count: number; /** Where the conversations behind it are listed. */ href?: string }
type FunnelStage = {
  name: string
  count: number
  /** Why conversations stopped here instead of reaching the next stage. What the reasons do not cover is shown as unknown. */
  drops?: FunnelReason[]
}
type FunnelSegment = { label: string; stages: FunnelStage[] }

type AgentFunnelProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  /** One funnel, or several to switch between, such as channels or models. */
  segments: FunnelSegment[]
  /** What is counted, singular and plural. */
  noun?: [string, string]
  /** Index of the stage whose losses are open at the start. Defaults to the biggest loss. */
  defaultStage?: number
  onStageChange?: (stage: string | null) => void
}

const number = new Intl.NumberFormat("en-US")
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
const share = (part: number, whole: number) => (whole > 0 ? part / whole : 0)
/** Rounds without turning a few into none or nearly all into all. */
const pct = (v: number) => (v > 0 && v < 0.01 ? "under 1%" : v < 1 && v > 0.99 ? "over 99%" : percent.format(v))
const lost = (stages: FunnelStage[], i: number) => (i < stages.length - 1 ? Math.max(0, stages[i].count - stages[i + 1].count) : 0)

function Reasons({ stage, next, noun }: { stage: FunnelStage; next: FunnelStage; noun: [string, string] }) {
  const gone = Math.max(0, stage.count - next.count)
  const known = [...(stage.drops ?? [])].sort((a, b) => b.count - a.count)
  const unknown = gone - known.reduce((sum, r) => sum + r.count, 0)
  const rows: FunnelReason[] = unknown > 0 ? [...known, { reason: known.length ? "Reason unknown" : "No reasons recorded", count: unknown }] : known
  const top = Math.max(1, ...rows.map((r) => r.count))
  return (
    <div className="rounded-sm bg-wash-faint p-3.5">
      <h3 className="text-ui font-medium text-pretty">
        {number.format(gone)} {noun[gone === 1 ? 0 : 1]} left after {stage.name}
      </h3>
      <p className="mt-0.5 text-caption text-muted-foreground">
        {pct(share(gone, stage.count))} of that stage did not reach {next.name}
      </p>
      <ul className="mt-2.5 flex flex-col">
        {rows.map((r) => {
          const body = (
            <>
              <span className="min-w-0 flex-1">{r.reason}</span>
              <span aria-hidden className="hidden h-1.5 w-28 shrink-0 @md/panel:block">
                <span className="block h-full min-w-0.5 rounded-full bg-destructive" style={{ width: `${(r.count / top) * 100}%` }} />
              </span>
              <span className="w-12 shrink-0 text-right font-medium tabular-nums">{number.format(r.count)}</span>
              <span className="w-9 shrink-0 text-right text-muted-foreground tabular-nums">{percent.format(share(r.count, gone))}</span>
              <span className="w-3.5 shrink-0">{r.href && <ArrowUpRightIcon aria-hidden className="size-3.5 text-ink-3" />}</span>
            </>
          )
          const row = "-mx-2 flex items-center gap-3 rounded-xs px-2 py-1.5 text-ui pointer-coarse:py-3"
          return (
            <li key={r.reason}>
              {r.href ? (
                <a href={r.href} className={cn(row, "outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus motion-reduce:transition-none")}>
                  {body}
                </a>
              ) : (
                <span className={row}>{body}</span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function AgentFunnel({ title = "Resolution funnel", segments, noun = ["conversation", "conversations"], defaultStage, onStageChange, ...props }: AgentFunnelProps) {
  const [label, setLabel] = React.useState(segments[0]?.label)
  const [picked, setPicked] = React.useState<string | null | undefined>(undefined)
  const id = React.useId()
  const segment = segments.find((s) => s.label === label) ?? segments[0]
  const stages = segment?.stages ?? []
  const start = stages[0]?.count ?? 0
  const end = stages.at(-1)?.count ?? 0
  const losses = stages.map((_, i) => lost(stages, i))
  const biggest = losses.indexOf(Math.max(...losses))
  // Until someone picks a stage, the biggest loss of the segment on show is open.
  const open = picked === undefined ? (defaultStage ?? biggest) : stages.findIndex((s) => s.name === picked)
  const shown = open >= 0 && losses[open] > 0 ? open : -1

  return (
    <DashboardPanel title={title} {...props}>
      {stages.length > 1 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <div>
              <p className="text-caption text-muted-foreground">
                {stages.at(-1)!.name}, share of {stages[0].name.toLowerCase()}
              </p>
              <p className="flex items-baseline gap-2">
                <span className="text-figure font-medium">{percent.format(share(end, start))}</span>
                <span className="text-ui text-muted-foreground tabular-nums">
                  {number.format(end)} of {number.format(start)}
                </span>
              </p>
            </div>
            {segments.length > 1 && (
              <ToggleGroup aria-label="Segment" size="sm" value={[segment.label]} onValueChange={(next) => next[0] && setLabel(next[0])}>
                {segments.map((s) => (
                  <ToggleGroupItem key={s.label} value={s.label}>
                    {s.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            )}
          </div>
          <ol className="-mx-2 flex flex-col gap-0.5 @2xl/panel:mx-0 @2xl/panel:grid @2xl/panel:auto-cols-fr @2xl/panel:grid-flow-col @2xl/panel:gap-0">
            {stages.map((stage, i) => {
              const h = Math.min(1, share(stage.count, start))
              const next = Math.min(h, share(stages[i + 1]?.count ?? 0, start))
              const last = i === stages.length - 1
              const on = i === shown
              const top = (v: number) => `${(1 - v) * 100}%`
              return (
                <li key={stage.name} className="min-w-0">
                  <button
                    type="button"
                    disabled={losses[i] === 0}
                    aria-expanded={losses[i] === 0 ? undefined : on}
                    aria-controls={losses[i] === 0 ? undefined : `${id}-reasons`}
                    onClick={() => {
                      const to = on ? null : stage.name
                      setPicked(to)
                      onStageChange?.(to)
                    }}
                    className={cn(
                      "group/stage flex size-full flex-col rounded-sm px-2 py-2 text-left outline-none transition-colors duration-[160ms] focus-visible:relative focus-visible:z-10 focus-visible:shadow-focus motion-reduce:transition-none @2xl/panel:rounded-none @2xl/panel:p-0 @2xl/panel:focus-visible:rounded-xs",
                      losses[i] > 0 && "hover:bg-wash-faint @2xl/panel:hover:bg-transparent",
                      on && "bg-wash-faint @2xl/panel:bg-transparent"
                    )}
                  >
                    <span className="flex w-full items-baseline justify-between gap-3 @2xl/panel:flex-col @2xl/panel:gap-0 @2xl/panel:pr-3">
                      <span className="min-w-0 text-ui font-medium @2xl/panel:w-full @2xl/panel:truncate">{stage.name}</span>
                      <span className="shrink-0 text-ui font-medium tabular-nums @2xl/panel:text-heading">{number.format(stage.count)}</span>
                    </span>

                    <span aria-hidden className="mt-1.5 block h-2 w-full overflow-hidden rounded-full bg-track @2xl/panel:hidden">
                      <span
                        className="block h-full min-w-0.5 rounded-full bg-chart-1 transition-[width] duration-[420ms] ease-fold motion-reduce:transition-none"
                        style={{ width: `${h * 100}%` }}
                      />
                    </span>

                    {/* The bar is this stage. Beside it, the blue slope carries on to the next stage and the wedge above it is what was lost. */}
                    <span aria-hidden className="mt-3 hidden h-36 w-full @2xl/panel:flex">
                      <span className="flex h-full w-2/5 shrink-0 items-end">
                        <span
                          className={cn("w-full bg-chart-1 transition-[height] duration-[420ms] ease-fold motion-reduce:transition-none", last ? "rounded-t-xs" : "rounded-tl-xs")}
                          style={{ height: `max(2px, ${h * 100}%)` }}
                        />
                      </span>
                      {!last && (
                        <span className="relative h-full flex-1">
                          <span
                            className="absolute inset-0 bg-chart-1/25 transition-[clip-path] duration-[420ms] ease-fold motion-reduce:transition-none"
                            style={{ clipPath: `polygon(0 ${top(h)}, 100% ${top(next)}, 100% 100%, 0 100%)` }}
                          />
                          <span
                            className={cn(
                              "absolute inset-0 transition-[clip-path,background-color] duration-[420ms] ease-fold motion-reduce:transition-none",
                              on ? "bg-destructive/55" : "bg-track group-hover/stage:bg-rule"
                            )}
                            style={{ clipPath: `polygon(0 ${top(h)}, 100% ${top(h)}, 100% ${top(next)})` }}
                          />
                        </span>
                      )}
                    </span>

                    <span className="mt-1.5 flex w-full flex-wrap gap-x-3 text-caption text-muted-foreground tabular-nums @2xl/panel:mt-2 @2xl/panel:flex-col">
                      {i === 0 ? <span>Everyone who started</span> : <span>{pct(h)} of start</span>}
                      {i > 0 && <span>{stages[i - 1].count ? `${pct(share(stage.count, stages[i - 1].count))} of previous` : "Nobody got this far"}</span>}
                      {losses[i] > 0 && (
                        <span className={cn("ml-auto font-medium @2xl/panel:mt-1 @2xl/panel:ml-0", on ? "text-destructive-ink" : "text-foreground")}>
                          {number.format(losses[i])} left
                          <span className="sr-only"> after this stage</span>
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div id={`${id}-reasons`}>
            {shown >= 0 ? (
              <Reasons stage={stages[shown]} next={stages[shown + 1]} noun={noun} />
            ) : (
              <p className="text-caption text-muted-foreground">{Math.max(...losses) > 0 ? "Press a stage to see why people left after it." : "Nobody left along the way."}</p>
            )}
          </div>
        </div>
      )}
    </DashboardPanel>
  )
}

export { AgentFunnel }
export type { AgentFunnelProps, FunnelSegment, FunnelStage, FunnelReason }
