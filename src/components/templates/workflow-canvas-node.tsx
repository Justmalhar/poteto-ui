"use client"

import * as React from "react"
import { PlusIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { StatusIcon } from "@/components/ui/status-icon"
import { nodeName, portsOf, type WorkflowNode } from "@/components/templates/workflow-canvas-graph"
import { KINDS, stepLabel, type StepLine } from "@/components/templates/workflow-canvas-kinds"
import type { EdgeState, WorkflowStepRun } from "@/components/templates/workflow-canvas-run"
import { NODE_HEIGHT, PILL_TOP, portX, widthOf } from "@/components/templates/workflow-canvas-view"

// Sizes divide by the zoom, so text and lines keep a readable size on the screen while the step around them shrinks.
const NAME = "text-[length:max(13px,calc(12px/var(--zoom)))] in-data-[detail=mid]:line-clamp-2 in-data-[detail=mid]:text-[length:calc(11px/var(--zoom))] in-data-[detail=mid]:whitespace-normal"
const LINE = "text-[length:max(12px,calc(11px/var(--zoom)))]"
const STATUS_SIZE = "size-[max(16px,calc(14px/var(--zoom)))]"
const RING = "[--w:calc(2px/var(--zoom))]"

function KindTile({ kind, className }: { kind: WorkflowNode["kind"]; className?: string }) {
  const Icon = KINDS[kind].icon
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-sm bg-wash text-foreground [&_svg]:size-4",
        kind === "trigger" && "rounded-full bg-primary text-primary-foreground",
        className
      )}
    >
      <Icon />
    </span>
  )
}

type WorkflowNodeCardProps = {
  node: WorkflowNode
  x: number
  y: number
  line: StepLine
  leadsTo: string
  run?: WorkflowStepRun
  running: boolean
  /** The ways out that lead somewhere, joined, so the card only renders when that changes. */
  used: string
  /** What each way out shows during a run, joined the same way. */
  taken?: string
  selected: boolean
  focusable: boolean
  moving: boolean
  editable: boolean
  /** While a connection is being drawn: whether it could end here. */
  drop?: "yes" | "no" | "over" | "refused"
  onDecide?: (nodeId: string, branch: string) => void
}

/** One step. The canvas around it listens for every press and key, so the card only draws. */
const WorkflowNodeCard = React.memo(function WorkflowNodeCard({ node, x, y, line, leadsTo, run, running, used, taken = "", selected, focusable, moving, editable, drop, onDecide }: WorkflowNodeCardProps) {
  const status = running ? (run?.status ?? "queued") : undefined
  const waiting = status === "waiting" && !!onDecide
  const skipped = status === "skipped"
  const ports = portsOf(node)
  const connected = used.split("|")
  const states = taken.split("|") as EdgeState[]

  return (
    <div
      data-node={node.id}
      data-selected={selected || undefined}
      className={cn("group/node absolute top-0 left-0", RING, moving ? "z-20" : waiting ? "z-10" : "hover:z-10", drop === "no" && "opacity-40")}
      style={{ width: widthOf(node), height: NODE_HEIGHT, transform: `translate(${x}px, ${y}px)` }}
    >
      <button
        type="button"
        data-node-button
        tabIndex={focusable ? 0 : -1}
        aria-label={stepLabel(node, line, run, leadsTo)}
        aria-pressed={selected}
        className={cn(
          "absolute inset-0 flex items-center gap-3 rounded-lg bg-card px-3 text-start shadow-ring outline-none select-none transition-[background-color,box-shadow] duration-[160ms] ease-out-soft motion-reduce:transition-none",
          "in-data-[detail=far]:justify-center in-data-[detail=far]:gap-6",
          editable && "cursor-grab",
          moving && "cursor-grabbing",
          skipped && "bg-surface text-muted-foreground",
          status === "running" && "shadow-[0_0_0_var(--w)_var(--foreground)]",
          status === "waiting" && "shadow-[0_0_0_var(--w)_var(--pt-warn)]",
          status === "failed" && "shadow-[0_0_0_var(--w)_var(--destructive)]",
          (selected || drop === "over") && "shadow-[0_0_0_var(--w)_var(--pt-pick)]",
          drop === "refused" && "shadow-[0_0_0_var(--w)_var(--destructive)]",
          "focus-visible:shadow-[0_0_0_var(--w)_var(--card),0_0_0_calc(var(--w)*2)_var(--ring)]"
        )}
      >
        <span className="relative shrink-0">
          <KindTile
            kind={node.kind}
            className={cn(
              "in-data-[detail=far]:size-9 in-data-[detail=far]:bg-transparent in-data-[detail=far]:text-foreground in-data-[detail=far]:[&_svg]:size-9 in-data-[detail=mid]:size-7",
              skipped && "bg-transparent text-ink-3 shadow-ring in-data-[detail=far]:shadow-none"
            )}
          />
          {status && (
            <span className={cn("absolute -end-2 -bottom-2 rounded-full bg-card p-px in-data-[detail=far]:hidden in-data-[detail=mid]:hidden", skipped && "bg-surface")}>
              <StatusIcon aria-hidden status={status} className={STATUS_SIZE} />
            </span>
          )}
        </span>
        <span className="flex min-w-0 flex-1 flex-col in-data-[detail=far]:hidden">
          <span className={cn("truncate font-medium leading-[1.25]", NAME)}>{nodeName(node)}</span>
          <span className={cn("flex min-w-0 gap-2 font-medium leading-[1.35] text-muted-foreground tabular-nums in-data-[detail=mid]:hidden", LINE)}>
            <span className={cn("flex min-w-0 items-center gap-1", line.tone === "bad" && "text-destructive-ink", line.tone === "warn" && "text-foreground")}>
              {line.tone === "warn" && !running && <TriangleAlertIcon className="size-[1em] shrink-0 text-warn" />}
              <span className="truncate">{line.text}</span>
            </span>
            {line.cost && <span className="shrink-0">{line.cost}</span>}
          </span>
        </span>
        {status ? (
          <StatusIcon aria-hidden status={status} className={cn(STATUS_SIZE, "hidden in-data-[detail=far]:block in-data-[detail=mid]:block")} />
        ) : (
          line.tone === "warn" && <TriangleAlertIcon className="hidden size-[calc(14px/var(--zoom))] shrink-0 text-warn in-data-[detail=far]:block in-data-[detail=mid]:block" />
        )}
      </button>

      {ports.map((port, index) => {
        const left = portX(node, port.id)
        if (port.label === undefined) {
          return (
            editable && (
              <button
                key={port.id}
                type="button"
                tabIndex={-1}
                data-port={port.id}
                aria-label={`Add or connect a step after ${nodeName(node)}`}
                className={cn(
                  "absolute grid size-[max(20px,calc(18px/var(--zoom)))] -translate-1/2 cursor-crosshair place-items-center rounded-full bg-primary text-primary-foreground transition-opacity duration-[160ms] after:absolute after:-inset-2.5 in-data-[detail=far]:hidden in-data-[detail=mid]:translate-y-0 [&_svg]:size-3/5 motion-reduce:transition-none",
                  connected.includes(port.id) && !selected && "opacity-0 group-focus-within/node:opacity-100 group-hover/node:opacity-100"
                )}
                style={{ left, top: NODE_HEIGHT }}
              >
                <PlusIcon />
              </button>
            )
          )
        }
        const state = states[index]
        const pill = "absolute -translate-x-1/2 truncate rounded-full font-medium in-data-[detail=far]:hidden"
        if (waiting) {
          return (
            <button
              key={port.id}
              type="button"
              data-decide={port.id}
              onClick={() => onDecide(node.id, port.id)}
              className={cn(
                pill,
                "h-[calc(28px/var(--zoom))] w-[104px] text-[length:max(12px,calc(12px/var(--zoom)))] outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft active:scale-[0.96] focus-visible:shadow-focus motion-reduce:transition-none pointer-coarse:h-[calc(40px/var(--zoom))]",
                index ? "bg-card text-foreground shadow-ring hover:bg-wash" : "bg-primary text-primary-foreground hover:bg-ink-76"
              )}
              style={{ left, top: PILL_TOP }}
            >
              {port.label}
            </button>
          )
        }
        const Pill = editable ? "button" : "span"
        return (
          <Pill
            key={port.id}
            {...(editable && { type: "button" as const, tabIndex: -1, "data-port": port.id, "aria-label": `Add or connect a step after ${port.label || "this branch"}` })}
            title={port.label}
            className={cn(
              pill,
              "h-6 max-w-[104px] px-2 text-[length:max(11px,calc(11px/var(--zoom)))] leading-6 shadow-ring in-data-[detail=mid]:px-1.5 in-data-[detail=mid]:text-[length:min(20px,calc(10px/var(--zoom)))]",
              editable && "cursor-crosshair transition-colors duration-[160ms] hover:bg-wash-firm motion-reduce:transition-none",
              state === "taken" || state === "live" ? "bg-primary text-primary-foreground" : running ? "bg-surface text-muted-foreground" : "bg-card text-foreground",
              editable && !connected.includes(port.id) && "shadow-[0_0_0_1px_var(--ring)]"
            )}
            style={{ left, top: PILL_TOP }}
          >
            {port.label || "No name"}
            {editable && !connected.includes(port.id) && <PlusIcon className="ms-1 inline size-[0.9em] align-[-0.1em]" />}
          </Pill>
        )
      })}
    </div>
  )
})

export { KindTile, WorkflowNodeCard }
