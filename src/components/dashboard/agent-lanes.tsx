"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type LaneBlockStatus = "done" | "running" | "failed" | "waiting"

type LaneBlock = {
  id: string
  label: string
  /** Minutes after the axis start. */
  start: number
  /** Minutes after the axis start. Leave it out while the block is running or waiting, and it grows to now. */
  end?: number
  status: LaneBlockStatus
  detail?: string
  cost?: number
}

type AgentLane = { id: string; agent: string; model?: string; blocks: LaneBlock[] }

const STATUS_TEXT: Record<LaneBlockStatus, string> = { done: "Done", running: "Running", failed: "Failed", waiting: "Waiting on approval" }

const BLOCK_CLASS: Record<LaneBlockStatus, string> = {
  done: "bg-wash-on text-foreground",
  running: "bg-[color-mix(in_srgb,var(--chart-1)_22%,var(--card))] text-foreground shadow-[inset_0_0_0_1px_var(--chart-1)]",
  failed: "bg-[color-mix(in_srgb,var(--destructive)_14%,var(--card))] text-foreground shadow-[inset_0_0_0_1px_var(--destructive)]",
  waiting: "text-foreground shadow-[inset_0_0_0_1px_var(--pt-warn)]",
}

// Stripes mark a block that is stalled on a person, so the state never rests on color alone.
const WAITING_STRIPES = {
  backgroundImage:
    "repeating-linear-gradient(135deg, color-mix(in srgb, var(--pt-warn) 30%, var(--card)) 0 5px, color-mix(in srgb, var(--pt-warn) 10%, var(--card)) 5px 10px)",
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 })

function clock(minuteOfDay: number) {
  const m = Math.round(minuteOfDay) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
}

type AgentLanesProps = Omit<DashboardPanelProps, "title"> & {
  lanes: AgentLane[]
  /** The current time, in minutes after the axis start. */
  now: number
  /** Minutes the axis covers before it starts to stretch past now. */
  span?: number
  /** Minute of the day the axis starts at, 540 for 09:00. */
  axisStart?: number
  /** Minutes between axis labels. */
  tick?: number
  title?: React.ReactNode
  onBlockSelect?: (block: LaneBlock, lane: AgentLane) => void
}

function AgentLanes({
  lanes,
  now,
  span = 60,
  axisStart = 540,
  tick = 15,
  title = "Agent lanes",
  onBlockSelect,
  className,
  ...props
}: AgentLanesProps) {
  const total = Math.max(span, Math.ceil((now + 5) / tick) * tick)
  const pct = (m: number) => `${(Math.min(Math.max(m, 0), total) / total) * 100}%`
  const ticks = Array.from({ length: Math.floor(total / tick) + 1 }, (_, i) => i * tick)
  const waiting = lanes.reduce((n, l) => n + l.blocks.filter((b) => b.status === "waiting").length, 0)

  return (
    <DashboardPanel
      title={title}
      description={`${lanes.length} agents, ${waiting} waiting on you, now ${clock(axisStart + now)}`}
      // The timeline bleeds to the panel edge, so the panel draws its focus ring.
      className={cn("has-[>[role=region]:focus-visible]:shadow-focus", className)}
      {...props}
    >
      <div className="-mx-4 overflow-x-auto outline-none" role="region" aria-label="Agent timeline" tabIndex={0}>
        <div className="relative min-w-[640px] pr-4">
          <div className="flex h-6 items-end">
            <div className="sticky left-0 z-20 w-32 shrink-0 self-stretch bg-card pl-4 @md:w-36" />
            <div className="relative h-full flex-1" aria-hidden>
              {ticks.map((t) => (
                <span
                  key={t}
                  className="absolute bottom-1 -translate-x-1/2 text-meta text-muted-foreground tabular-nums first:translate-x-0 last:-translate-x-full"
                  style={{ left: pct(t) }}
                >
                  {clock(axisStart + t)}
                </span>
              ))}
            </div>
          </div>

          <ul className="flex flex-col">
            {lanes.map((lane) => (
              <li key={lane.id} className="flex h-11 items-center">
                <div className="sticky left-0 z-20 flex h-full w-32 shrink-0 flex-col justify-center bg-card pr-3 pl-4 @md:w-36">
                  <span className="truncate text-ui font-medium">{lane.agent}</span>
                  {lane.model && <span className="truncate text-meta text-muted-foreground">{lane.model}</span>}
                </div>
                <div className="relative h-8 flex-1 rounded-sm bg-wash-faint">
                  {ticks.slice(1, -1).map((t) => (
                    <span key={t} aria-hidden className="absolute inset-y-0 w-px bg-wash" style={{ left: pct(t) }} />
                  ))}
                  {lane.blocks.map((block) => {
                    const end = block.end ?? now
                    const label = `${block.label}, ${STATUS_TEXT[block.status]}, ${clock(axisStart + block.start)} to ${block.end === undefined ? "now" : clock(axisStart + end)}`
                    return (
                      <Tooltip key={block.id}>
                        <TooltipTrigger
                          render={
                            <button
                              type="button"
                              aria-label={label}
                              data-status={block.status}
                              onClick={() => onBlockSelect?.(block, lane)}
                              className={cn(
                                "@container/block absolute inset-y-1 flex min-w-1.5 items-center overflow-hidden rounded-xs px-1.5 text-left text-caption outline-none transition-[width,scale] duration-[420ms] ease-out-soft focus-visible:z-10 focus-visible:shadow-focus active:scale-[0.96] motion-reduce:transition-none",
                                BLOCK_CLASS[block.status],
                                !onBlockSelect && "cursor-default active:scale-100"
                              )}
                              style={{
                                left: pct(block.start),
                                width: `calc(${pct(end)} - ${pct(block.start)})`,
                                ...(block.status === "waiting" ? WAITING_STRIPES : null),
                              }}
                            />
                          }
                        >
                          <span className="hidden truncate @min-[2.25rem]/block:block">{block.label}</span>
                        </TooltipTrigger>
                        <TooltipContent className="flex-col items-start gap-0.5 py-2">
                          <span>{block.label}</span>
                          <span className="font-normal opacity-70">
                            {lane.agent}, {STATUS_TEXT[block.status].toLowerCase()}
                          </span>
                          <span className="font-normal tabular-nums opacity-70">
                            {clock(axisStart + block.start)} to {block.end === undefined ? "now" : clock(axisStart + end)}, {Math.round(end - block.start)} min
                            {block.cost !== undefined && `, ${usd.format(block.cost)}`}
                          </span>
                          {block.detail && <span className="font-normal opacity-70">{block.detail}</span>}
                        </TooltipContent>
                      </Tooltip>
                    )
                  })}
                </div>
              </li>
            ))}
          </ul>
          <div className="h-6" />

          <div aria-hidden className="pointer-events-none absolute inset-y-0 right-4 left-32 z-10 @md:left-36">
            <div className="absolute top-5 bottom-0 w-px bg-destructive transition-[left] duration-[420ms] ease-out-soft motion-reduce:transition-none" style={{ left: pct(now) }}>
              <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded-full bg-destructive px-1.5 text-meta text-white">Now</span>
            </div>
          </div>
        </div>
      </div>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-muted-foreground" aria-label="Legend">
        {(["done", "running", "waiting", "failed"] as const).map((s) => (
          <li key={s} className="flex items-center gap-1.5">
            <span aria-hidden className={cn("size-3 rounded-dot", BLOCK_CLASS[s])} style={s === "waiting" ? WAITING_STRIPES : undefined} />
            {STATUS_TEXT[s]}
          </li>
        ))}
      </ul>
    </DashboardPanel>
  )
}

export { AgentLanes }
export type { AgentLane, AgentLanesProps, LaneBlock, LaneBlockStatus }
