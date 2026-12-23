"use client"

import * as React from "react"
import { CornerDownRightIcon, PlusIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { nodeName, portsOf, type PortRef, type WorkflowField, type WorkflowGraph, type WorkflowKind, type WorkflowNode, type WorkflowProblem } from "@/components/templates/workflow-canvas-graph"
import { stepLabel, stepLine } from "@/components/templates/workflow-canvas-kinds"
import { AddStepMenu } from "@/components/templates/workflow-canvas-menu"
import { KindTile } from "@/components/templates/workflow-canvas-node"
import { outline, type Lane, type OutlineItem, type WorkflowRun } from "@/components/templates/workflow-canvas-run"

type WorkflowListProps = {
  graph: WorkflowGraph
  run?: WorkflowRun
  fields: Record<WorkflowKind, WorkflowField[]>
  problems: WorkflowProblem[]
  editable: boolean
  selectedId: string | null
  onOpen: (id: string) => void
  onAdd: (kind: WorkflowKind, after?: PortRef) => void
  onDecide?: (nodeId: string, branch: string) => void
  className?: string
}

/** The same workflow as an outline: run order from top to bottom, with each branch under the step that picks it. */
function WorkflowList({ graph, run, fields, problems, editable, selectedId, onOpen, onAdd, onDecide, className }: WorkflowListProps) {
  const { items, loose } = React.useMemo(() => outline(graph), [graph])

  const row = (node: WorkflowNode) => {
    const step = run?.steps[node.id]
    const problem = editable ? problems.find((p) => p.nodeId === node.id) : undefined
    const line = stepLine(node, fields[node.kind], !!run, step, problem)
    const status = run ? (step?.status ?? "queued") : undefined
    const waiting = status === "waiting" && onDecide
    const single = portsOf(node)[0]?.label === undefined
    return (
      <div className={cn("rounded-lg bg-card shadow-ring has-[[data-row]:focus-visible]:shadow-focus!", status === "skipped" && "bg-surface text-muted-foreground", selectedId === node.id && "shadow-[0_0_0_2px_var(--pt-pick)]", status === "waiting" && "shadow-[0_0_0_2px_var(--pt-warn)]", status === "failed" && "shadow-[0_0_0_2px_var(--destructive)]")}>
        <div className="flex items-center">
          <button
            type="button"
            data-row={node.id}
            aria-label={stepLabel(node, line, step, "")}
            onClick={() => onOpen(node.id)}
            className="flex min-h-14 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-3 py-2 text-start outline-none"
          >
            <KindTile kind={node.kind} className={status === "skipped" ? "bg-transparent text-ink-3 shadow-ring" : undefined} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-ui font-medium">{nodeName(node)}</span>
              <span className={cn("flex min-w-0 items-center gap-1 text-caption font-medium text-muted-foreground tabular-nums", line.tone === "warn" && "text-foreground", line.tone === "bad" && "text-destructive-ink")}>
                {line.tone === "warn" && !run && <TriangleAlertIcon aria-hidden className="size-3 shrink-0 text-warn" />}
                <span className="truncate">{line.text}</span>
                {line.cost && <span className="ms-1 shrink-0">{line.cost}</span>}
              </span>
            </span>
            {status && <StatusIcon aria-hidden status={status} />}
          </button>
          {editable && single && (
            <AddStepMenu onAdd={(kind) => onAdd(kind, { from: node.id, port: "out" })}>
              <Button variant="ghost" size="icon" aria-label={`Add a step after ${nodeName(node)}`} className="me-2.5 text-ink-3 hover:text-foreground">
                <PlusIcon />
              </Button>
            </AddStepMenu>
          )}
        </div>
        {waiting && (
          <div className="flex flex-col gap-3 px-3 pb-3">
            <p className="text-ui text-ink-2">{step?.question ?? node.values?.question}</p>
            <div className="flex flex-wrap gap-2">
              {portsOf(node).map((port, i) => (
                <Button key={port.id} variant={i ? "secondary" : "default"} onClick={() => onDecide(node.id, port.id)}>
                  {port.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  const lane = (node: WorkflowNode, { port, items, end }: Lane, index: number) => {
    const step = run?.steps[node.id]
    const taken = !!run && (node.kind === "loop" ? !!step?.round : step?.status === "done" && step.branch === port?.id)
    const passed = !!run && !taken && (step?.status === "done" || step?.status === "skipped")
    const label = port ? port.label || "No name" : "At the same time"
    return (
      <li key={`${port?.id ?? "out"}${index}`} className="flex min-w-0 flex-col gap-1.5">
        <div className="flex h-7 items-center gap-1.5">
          <CornerDownRightIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          <span className={cn("min-w-0 truncate rounded-full bg-card px-2 text-meta font-medium leading-6 shadow-ring", taken && "bg-primary text-primary-foreground", passed && "bg-surface text-muted-foreground")}>{label}</span>
          {passed && <span className="text-caption font-medium text-muted-foreground">Not taken</span>}
          {editable && port && (
            <AddStepMenu onAdd={(kind) => onAdd(kind, { from: node.id, port: port.id })}>
              <Button variant="ghost" size="icon-sm" aria-label={`Add a step first in ${label}`} className="text-ink-3 hover:text-foreground">
                <PlusIcon />
              </Button>
            </AddStepMenu>
          )}
        </div>
        <div className="ps-5.5">
          {items.length > 0 && list(items)}
          <LaneEnd end={end} empty={!items.length} loop={node.kind === "loop"} onOpen={onOpen} />
        </div>
      </li>
    )
  }

  const list = (items: OutlineItem[]) => (
    <ol className="flex min-w-0 flex-col gap-1.5">
      {items.map((item) => (
        <li key={item.node.id} className="flex min-w-0 flex-col gap-1.5">
          {row(item.node)}
          {item.lanes.length > 0 && <ul className="flex min-w-0 flex-col gap-1.5 ps-3">{item.lanes.map((l, i) => lane(item.node, l, i))}</ul>}
        </li>
      ))}
    </ol>
  )

  return (
    <div data-slot="workflow-list" className={cn("min-h-0 min-w-0 overflow-y-auto bg-stage p-3 text-foreground", className)}>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-1.5 pb-4">
        {list(items)}
        {loose.length > 0 && (
          <section className="mt-4 flex flex-col gap-1.5">
            <h2 className="px-1 text-ui font-medium">Not connected</h2>
            <p className="px-1 pb-1 text-caption text-muted-foreground">Nothing leads to these steps, so they never run.</p>
            {list(loose)}
          </section>
        )}
        {editable && !graph.nodes.some((node) => node.kind === "trigger") && (
          <Button variant="secondary" className="self-start" onClick={() => onAdd("trigger")}>
            <PlusIcon data-icon="inline-start" />
            Add a trigger
          </Button>
        )}
      </div>
    </div>
  )
}

function LaneEnd({ end, empty, loop, onOpen }: { end: Lane["end"]; empty: boolean; loop: boolean; onOpen: (id: string) => void }) {
  const note = "px-1 pt-1.5 text-caption font-medium text-muted-foreground first:pt-0"
  if (typeof end === "object") {
    return (
      <p className={note}>
        Then{" "}
        <button type="button" onClick={() => onOpen(end.goesTo.id)} className="rounded-xs text-foreground underline underline-offset-4 outline-none focus-visible:shadow-focus">
          {nodeName(end.goesTo)}
        </button>
      </p>
    )
  }
  if (end === "loop") return <p className={note}>Back to the start of the loop</p>
  if (end === "end") return <p className={note}>{loop && empty ? "Nothing repeats yet" : "The workflow ends here"}</p>
  return empty ? <p className={note}>Goes straight on</p> : null
}

export { WorkflowList }
