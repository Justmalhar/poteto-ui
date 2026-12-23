"use client"

import * as React from "react"
import { ListIcon, PencilIcon, PlayIcon, Redo2Icon, SquareIcon, TriangleAlertIcon, Undo2Icon, WorkflowIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { StatusIcon } from "@/components/ui/status-icon"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { findNode, findProblems, nodeName, type WorkflowField, type WorkflowGraph, type WorkflowKind, type WorkflowNode, type WorkflowProblem } from "@/components/templates/workflow-canvas-graph"
import { DEFAULT_FIELDS } from "@/components/templates/workflow-canvas-kinds"
import { WorkflowList } from "@/components/templates/workflow-canvas-list"
import { KindTile } from "@/components/templates/workflow-canvas-node"
import { StepResult, StepSettings, kindLine } from "@/components/templates/workflow-canvas-panel"
import { formatCost, formatSeconds, isLive, runCost, type WorkflowRun } from "@/components/templates/workflow-canvas-run"
import { WorkflowStage, type StageHandle } from "@/components/templates/workflow-canvas-stage"
import { useNarrow } from "@/components/templates/use-narrow"
import { useWorkflowEditor, type AddPlace } from "@/components/templates/use-workflow-editor"

type WorkflowCanvasProps = Omit<React.ComponentProps<"div">, "title" | "children"> & {
  title: string
  graph: WorkflowGraph
  /** Called with the whole new graph after every change. Without it the workflow can only be read. */
  onGraphChange?: (graph: WorkflowGraph) => void
  /** A run to show on the same steps. Editing is off until it is closed. */
  run?: WorkflowRun
  onRun?: () => void
  onStop?: () => void
  /** Goes back to editing. */
  onRunClose?: () => void
  /** A person chose a branch on a waiting approval. */
  onDecide?: (nodeId: string, branch: string) => void
  onRetry?: (nodeId: string) => void
  /** What each kind of step needs. Replaces the default fields of the kinds you name. */
  fields?: Partial<Record<WorkflowKind, WorkflowField[]>>
  /** Defaults to the canvas, and to the list in a narrow container. */
  defaultView?: "canvas" | "list"
  defaultSelectedId?: string
}

const NARROW = 672
/** Under this the panel opens over the canvas, so the canvas keeps its width. */
const STACKED = 840

function runLine(run: WorkflowRun, graph: WorkflowGraph): { node?: WorkflowNode; text: string; more?: string } {
  const at = (status: string) => graph.nodes.find((node) => run.steps[node.id]?.status === status)
  const node = run.status === "waiting" ? at("waiting") : run.status === "failed" ? at("failed") : run.status === "running" ? at("running") : undefined
  if (run.status === "waiting") return { node, text: `Waiting for ${node?.values?.person ?? "a person"}`, more: node && (run.steps[node.id]?.question ?? node.values?.question) }
  if (run.status === "failed") return { node, text: node ? `Failed at ${nodeName(node)}` : "Failed" }
  if (run.status === "running") return { node, text: node ? nodeName(node) : "Starting" }
  return { node, text: run.status === "done" ? "Finished" : "Stopped" }
}

function WorkflowCanvas({ title, graph, onGraphChange, run, onRun, onStop, onRunClose, onDecide, onRetry, fields: ownFields, defaultView, defaultSelectedId, className, onKeyDown, ...props }: WorkflowCanvasProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const stage = React.useRef<StageHandle>(null)
  const panel = React.useRef<HTMLDivElement>(null)
  const narrow = useNarrow(root, NARROW)
  const stacked = useNarrow(root, STACKED)
  const hydrated = React.useSyncExternalStore(() => () => {}, () => true, () => false)
  const [chosen, setChosen] = React.useState(defaultView ?? null)
  // In a small container the panel is a sheet over everything, so a step selected by default waits there until someone opens it.
  const [opened, setOpened] = React.useState(false)
  const [problemsOpen, setProblemsOpen] = React.useState(false)
  // A step to put the focus on after the panel opens: "name" for a new step, or the field a problem is about.
  const [focusField, setFocusField] = React.useState<string | null>(null)
  const editable = !!onGraphChange && !run
  const fields = React.useMemo(() => ({ ...DEFAULT_FIELDS, ...ownFields }), [ownFields])
  const problems = React.useMemo(() => findProblems(graph, fields), [graph, fields])
  const blocking = problems.filter((problem) => problem.blocks).length
  const { actions, selectedId, message, canUndo, canRedo } = useWorkflowEditor(graph, editable ? onGraphChange : undefined, defaultSelectedId ?? null)
  const selected = findNode(graph, selectedId)
  const view = chosen ?? (hydrated && narrow ? "list" : "canvas")

  const open = (id: string) => {
    setOpened(true)
    actions.select(id)
  }
  const add = (kind: WorkflowKind, place: AddPlace) => {
    stage.current?.hold()
    const id = actions.add(kind, place)
    setOpened(true)
    setFocusField("name")
    requestAnimationFrame(() => stage.current?.show(id))
  }
  const go = (problem: WorkflowProblem) => {
    setProblemsOpen(false)
    if (!problem.nodeId) return add("trigger", { at: { x: graph.nodes[0]?.x ?? 0, y: (graph.nodes[0]?.y ?? 0) - 116 } })
    stage.current?.hold()
    open(problem.nodeId)
    setFocusField(problem.fieldId ?? "name")
    stage.current?.show(problem.nodeId)
  }
  const close = () => {
    const id = selectedId
    actions.select(null)
    requestAnimationFrame(() => {
      if (id && view === "canvas") stage.current?.focus(id)
      else if (id) root.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"]`)?.focus()
    })
  }

  // Undoing or deleting the selected step takes its panel away. The keys still have to reach this workflow afterwards.
  const hasPanel = !!selected
  React.useEffect(() => {
    if (!hasPanel) return
    const el = root.current
    return () => {
      if (document.activeElement === document.body || !document.activeElement) el?.focus({ preventScroll: true })
    }
  }, [hasPanel])

  React.useEffect(() => {
    if (!focusField || !selectedId) return
    // The menu that added the step and the sheet both move the focus themselves, so this waits for them.
    const timer = setTimeout(() => {
      const field = panel.current?.querySelector<HTMLInputElement>(`[data-field="${CSS.escape(focusField)}"]`)
      field?.focus()
      if (focusField === "name") field?.select?.()
      setFocusField(null)
    }, 60)
    return () => clearTimeout(timer)
  }, [focusField, selectedId])

  // A run says its news once, whichever view is open.
  const news = run ? `${runLine(run, graph).text}${run.status === "done" ? ` in ${formatSeconds(run.seconds)}` : ""}` : ""

  const details = selected && (
    <div ref={panel}>
      {run ? (
        <StepResult node={selected} run={run.steps[selected.id]} fields={fields[selected.kind]} onDecide={onDecide} onRetry={onRetry} />
      ) : editable ? (
        <StepSettings key={selected.id} node={selected} graph={graph} fields={fields[selected.kind]} problems={problems} actions={actions} />
      ) : (
        <StepResult node={selected} fields={fields[selected.kind]} />
      )}
    </div>
  )

  const list = (
    <WorkflowList
      graph={graph}
      run={run}
      fields={fields}
      problems={problems}
      editable={editable}
      selectedId={selectedId}
      onOpen={open}
      onAdd={(kind, after) => add(kind, { after })}
      onDecide={onDecide}
      className={cn("flex-1", chosen === null && !hydrated && "@2xl:hidden")}
    />
  )

  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="workflow-canvas"
      className={cn("@container relative flex h-full min-h-0 w-full flex-col overflow-hidden bg-background text-foreground outline-none", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !editable || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return
        event.preventDefault()
        if (event.shiftKey) actions.redo()
        else actions.undo()
      }}
      {...props}
    >
      <header className={cn("flex min-h-14 shrink-0 items-center gap-2 px-3 py-2.5 shadow-[inset_0_-1px_0_var(--border)] @md:px-4", editable && "flex-wrap @md:flex-nowrap")}>
        <h1 className={cn("min-w-0 flex-1 truncate text-label font-medium", editable && "basis-full @md:basis-0")}>{title}</h1>
        {editable && (
          <>
            <div className="-ms-2 me-auto flex @md:ms-0 @md:me-0">
              <Button variant="ghost" size="icon" aria-label="Undo" aria-disabled={!canUndo} onClick={actions.undo} className="aria-disabled:opacity-40">
                <Undo2Icon />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Redo" aria-disabled={!canRedo} onClick={actions.redo} className="aria-disabled:opacity-40">
                <Redo2Icon />
              </Button>
            </div>
            {problems.length > 0 && (
              <Popover open={problemsOpen} onOpenChange={setProblemsOpen}>
                <PopoverTrigger render={<Button variant="secondary" aria-label={`${problems.length} to look at`} className="px-3 tabular-nums" />}>
                  <TriangleAlertIcon className="text-warn" />
                  {problems.length}
                  <span className="hidden @3xl:inline">to look at</span>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 gap-1 p-1.5">
                  <PopoverTitle className="px-2.5 pt-2 pb-1 text-caption text-muted-foreground">{blocking ? `Fix ${blocking} before it can run` : "It can run, but check these"}</PopoverTitle>
                  <ul>
                    {problems.map((problem) => (
                      <li key={problem.id}>
                        <button type="button" onClick={() => go(problem)} className="flex w-full items-start gap-2 rounded-sm px-2.5 py-2 text-start text-ui outline-none hover:bg-wash focus-visible:shadow-focus">
                          <TriangleAlertIcon aria-hidden className={cn("mt-px size-4 shrink-0", problem.blocks ? "text-warn" : "text-ink-3")} />
                          <span className="flex min-w-0 flex-col">
                            <span className="font-medium">{problem.text}</span>
                            {problem.nodeId && <span className="truncate text-caption text-muted-foreground">{nodeName(findNode(graph, problem.nodeId)!)}</span>}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </PopoverContent>
              </Popover>
            )}
          </>
        )}
        <ToggleGroup aria-label="View" value={[view]} onValueChange={(value) => value[0] && setChosen(value[0] as "canvas" | "list")}>
          <ToggleGroupItem value="canvas" aria-label="Canvas">
            <WorkflowIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List">
            <ListIcon />
          </ToggleGroupItem>
        </ToggleGroup>
        {run && onStop && isLive(run) ? (
          <Button variant="secondary" onClick={onStop}>
            <SquareIcon data-icon="inline-start" className="size-3.5 fill-current" />
            Stop
          </Button>
        ) : run && onRunClose && !isLive(run) ? (
          <Button variant="secondary" onClick={onRunClose}>
            <PencilIcon data-icon="inline-start" />
            Edit
          </Button>
        ) : (
          !run && onRun && (
            <Button aria-label="Run" onClick={() => (blocking ? setProblemsOpen(true) : onRun())}>
              <PlayIcon data-icon="inline-start" className="size-3.5 fill-current" />
              <span className="hidden @xs:inline">Run</span>
            </Button>
          )
        )}
      </header>

      {run && <RunBar run={run} graph={graph} onShow={(id) => (open(id), stage.current?.hold(), stage.current?.show(id))} />}

      <div className="flex min-h-0 flex-1">
        {(view === "canvas" || !hydrated) && (
          <WorkflowStage
            ref={stage}
            graph={graph}
            run={run}
            fields={fields}
            problems={problems}
            editable={editable}
            selectedId={selectedId}
            actions={actions}
            onAdd={add}
            onOpen={open}
            onDecide={onDecide}
            className={cn("flex-1", chosen === null && !hydrated && "hidden @2xl:block")}
          />
        )}
        {(view === "list" || (chosen === null && !hydrated)) && list}
        {selected && !stacked && (
          <aside aria-label="Step" className="hidden w-[300px] shrink-0 flex-col overflow-y-auto bg-card shadow-[inset_1px_0_0_var(--border)] @min-[840px]:flex">
            <div className="flex items-start gap-2.5 p-4 pb-0">
              <KindTile kind={selected.kind} />
              <div className="min-w-0 flex-1">
                <h2 className="text-label font-medium [overflow-wrap:anywhere]">{nodeName(selected)}</h2>
                <p className="text-caption text-muted-foreground">{kindLine(selected)}</p>
              </div>
              <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={close} className="-me-1 text-ink-3 hover:text-foreground">
                <XIcon />
              </Button>
            </div>
            <div className="p-4 pt-5">{details}</div>
          </aside>
        )}
      </div>

      <Sheet open={!!selected && stacked && opened} onOpenChange={(open) => !open && close()}>
        <SheetContent side={narrow ? "bottom" : "right"} container={root} className={narrow ? "max-h-[calc(100%-4rem)]!" : undefined}>
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle className="[overflow-wrap:anywhere]">{nodeName(selected)}</SheetTitle>
                <SheetDescription>{kindLine(selected)}</SheetDescription>
              </SheetHeader>
              <div className="p-6 pt-1">{details}</div>
            </>
          )}
        </SheetContent>
      </Sheet>
      <p role="status" className="sr-only">{message}</p>
      <p role="status" className="sr-only">{news}</p>
    </div>
  )
}

function RunBar({ run, graph, onShow }: { run: WorkflowRun; graph: WorkflowGraph; onShow: (id: string) => void }) {
  const { node, text, more } = runLine(run, graph)
  const cost = runCost(run)
  return (
    <div className="flex min-h-11 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 px-3 py-1.5 text-ui font-medium shadow-[inset_0_-1px_0_var(--border)] @md:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <StatusIcon aria-hidden status={run.status} />
        <span className={cn("truncate", more && "shrink-0")}>{text}</span>
        {more && <span className="hidden min-w-0 truncate text-muted-foreground @2xl:block" title={more}>{more}</span>}
        {node && (
          <Button variant="secondary" size="xs" onClick={() => onShow(node.id)}>
            Show
          </Button>
        )}
      </div>
      <dl className="flex shrink-0 items-center gap-4 text-muted-foreground tabular-nums">
        {run.name && <dd className="hidden @md:block">{run.name}</dd>}
        <div className="flex">
          <dt className="sr-only">Time</dt>
          <dd>{formatSeconds(run.seconds)}</dd>
        </div>
        <div className="flex">
          <dt className="sr-only">Cost</dt>
          <dd>{formatCost(cost)}</dd>
        </div>
      </dl>
    </div>
  )
}

export { WorkflowCanvas }
export type { WorkflowCanvasProps, WorkflowField, WorkflowGraph, WorkflowKind, WorkflowRun }
