"use client"

import * as React from "react"
import { CirclePlusIcon, Trash2Icon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { backEdges, connectProblem, disconnect, edgeId, findNode, nodeName, portsOf, type WorkflowField, type WorkflowGraph, type WorkflowKind, type WorkflowProblem } from "@/components/templates/workflow-canvas-graph"
import { WorkflowEdgeLine } from "@/components/templates/workflow-canvas-edge"
import { AddStepMenu } from "@/components/templates/workflow-canvas-menu"
import { WorkflowNodeCard } from "@/components/templates/workflow-canvas-node"
import { stepLine } from "@/components/templates/workflow-canvas-kinds"
import { edgeState, type WorkflowRun } from "@/components/templates/workflow-canvas-run"
import { StepPalette, ViewTools } from "@/components/templates/workflow-canvas-tools"
import { NODE_HEIGHT, NODE_WIDTH, midOf, neighbour, pathOf, portPoint, routeEdge, tidy, toCanvas, type Direction, type Point } from "@/components/templates/workflow-canvas-view"
import type { AddPlace, WorkflowActions } from "@/components/templates/use-workflow-editor"
import { useWorkflowGestures } from "@/components/templates/use-workflow-gestures"
import { useWorkflowViewport, type ViewportApi } from "@/components/templates/use-workflow-viewport"

const ARROWS: Record<string, Direction> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }
const STATE_ORDER = { skipped: 0, idle: 1, taken: 2, live: 3 }

/** What the parts around the canvas may ask of it. */
type StageHandle = { show: ViewportApi["show"]; hold: () => void; focus: (id: string) => void }

type WorkflowStageProps = {
  ref?: React.Ref<StageHandle>
  graph: WorkflowGraph
  run?: WorkflowRun
  fields: Record<WorkflowKind, WorkflowField[]>
  problems: WorkflowProblem[]
  editable: boolean
  selectedId: string | null
  actions: WorkflowActions
  onAdd: (kind: WorkflowKind, place: AddPlace) => void
  onOpen: (id: string) => void
  onDecide?: (nodeId: string, branch: string) => void
  className?: string
}

function WorkflowStage({ ref, graph, run, fields, problems, editable, selectedId, actions, onAdd, onOpen, onDecide, className }: WorkflowStageProps) {
  const surface = React.useRef<HTMLDivElement>(null)
  const [cursor, setCursor] = React.useState<string | null>(null)
  const [edge, setEdge] = React.useState<string | null>(null)
  const [hint, setHint] = React.useState(0)
  const { api, view, style, glide, detail } = useWorkflowViewport(surface, graph, selectedId, () => setHint((n) => n + 1))
  const { moving, linking, asking, setAsking, startLink, moveLink, endLink, wasDrag, handlers } = useWorkflowGestures({ surface, graph, editable, viewport: api, actions })

  const focus = React.useCallback((id: string) => {
    setCursor(id)
    api.show(id)
    surface.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(id)}"] [data-node-button]`)?.focus({ preventScroll: true })
  }, [api])
  React.useImperativeHandle(ref, () => ({ show: api.show, hold: api.hold, focus }), [api, focus])

  React.useEffect(() => {
    if (!hint) return
    const timer = setTimeout(() => setHint(0), 1800)
    return () => clearTimeout(timer)
  }, [hint])

  const back = React.useMemo(() => backEdges(graph), [graph])
  const routes = React.useMemo(() => new Map(graph.edges.map((e) => [edgeId(e), routeEdge(graph, e, back.has(edgeId(e)))])), [graph, back])
  // Only the edges that touch a moving step are routed again before it lands.
  const moved = moving && { ...graph, nodes: graph.nodes.map((node) => (node.id === moving.id ? { ...node, x: moving.x, y: moving.y } : node)) }
  const pointsOf = (e: WorkflowGraph["edges"][number]) => (moved && (e.from === moving.id || e.to === moving.id) ? routeEdge(moved, e, back.has(edgeId(e))) : (routes.get(edgeId(e)) ?? []))
  const edges = graph.edges
    .map((e) => ({ edge: e, id: edgeId(e), points: pointsOf(e), state: edgeState(e, run, back.has(edgeId(e))) }))
    .sort((a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state])
  const picked = editable ? edges.find((e) => e.id === edge) : undefined

  const facts = React.useMemo(() => {
    const firstProblem = new Map<string, WorkflowProblem>()
    for (const problem of problems) if (problem.nodeId && !firstProblem.has(problem.nodeId)) firstProblem.set(problem.nodeId, problem)
    return new Map(graph.nodes.map((node) => {
      const out = graph.edges.filter((e) => e.from === node.id)
      const label = (port: string) => portsOf(node).find((p) => p.id === port)?.label
      return [node.id, {
        line: stepLine(node, fields[node.kind], !!run, run?.steps[node.id], editable ? firstProblem.get(node.id) : undefined),
        leadsTo: out.length ? `Leads to ${out.map((e) => `${label(e.port) ? `${label(e.port)}: ` : ""}${nodeName(findNode(graph, e.to)!)}`).join(", ")}` : "Leads nowhere",
        used: out.map((e) => e.port).join("|"),
        taken: run && portsOf(node).map((port) => out.filter((e) => e.port === port.id).map((e) => edgeState(e, run, back.has(edgeId(e)))).find((s) => s === "taken" || s === "live") ?? (run.steps[node.id]?.branch === port.id && run.steps[node.id]?.status === "done" ? "taken" : "idle")).join("|"),
      }]
    }))
  }, [graph, run, fields, problems, editable, back])

  const tabId = findNode(graph, cursor)?.id ?? findNode(graph, selectedId)?.id ?? graph.nodes[0]?.id
  const [from, port] = [linking?.from, linking?.port]
  const refused = React.useMemo(() => new Set(from && port ? graph.nodes.filter((node) => connectProblem(graph, { from, port }, node.id)).map((node) => node.id) : []), [graph, from, port])
  const dropState = (id: string) => {
    if (!linking || id === linking.from) return undefined
    if (linking.over === id) return linking.problem ? "refused" : "over"
    return refused.has(id) ? "no" : undefined
  }

  // React sends events from an open menu up through here too, though the menu is not on the canvas.
  const outside = (event: React.SyntheticEvent) => !event.currentTarget.contains(event.target as Node)

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (outside(event)) return
    const id = (event.target as HTMLElement).closest<HTMLElement>("[data-node]")?.dataset.node
    const node = findNode(graph, id)
    if (event.ctrlKey || event.metaKey) return
    const way = ARROWS[event.key]
    const key = event.key.toLowerCase()
    const done = () => {
      event.preventDefault()
      event.stopPropagation()
    }
    if (linking?.keyboard) {
      if (way) moveLink(way)
      else if (key === "c") startLink(linking.from)
      else if (key === "enter" || key === " ") endLink(true)
      else if (key === "escape" || key === "tab") endLink(false)
      else return
      return key === "tab" ? undefined : done()
    }
    if (key === "+" || key === "=") return done(), api.zoom(1.25)
    if (key === "-") return done(), api.zoom(1 / 1.25)
    if (key === "f") return done(), api.fit()
    if (key === "escape" && (selectedId || edge)) return done(), actions.select(null), setEdge(null)
    if (!node) {
      if (way && tabId) return done(), focus(tabId)
      if (picked && (key === "delete" || key === "backspace")) return done(), actions.change(disconnect(graph, picked.id), undefined, "Connection removed")
      return
    }
    if (way && event.altKey) {
      if (!editable) return
      done()
      const step = event.shiftKey ? 32 : 8
      const x = node.x + (way === "left" ? -step : way === "right" ? step : 0)
      const y = node.y + (way === "up" ? -step : way === "down" ? step : 0)
      api.hold()
      actions.change({ ...graph, nodes: graph.nodes.map((n) => (n.id === node.id ? { ...n, x, y } : n)) }, `move:${node.id}`, `Moved ${way}`)
      return requestAnimationFrame(() => api.show(node.id))
    }
    if (way) {
      done()
      const next = neighbour(graph, node, way)
      if (!next) return actions.say(way === "down" ? "Nothing follows this step" : way === "up" ? "Nothing leads here" : "No step on this side")
      focus(next.id)
      if (selectedId) actions.select(next.id)
      return
    }
    if (!editable) return
    if (key === "c") return done(), api.hold(), startLink(node.id)
    if (key === "a") {
      done()
      api.hold()
      const port = portsOf(node).find((p) => !graph.edges.some((e) => e.from === node.id && e.port === p.id)) ?? portsOf(node)[0]
      return port && setAsking({ at: portPoint(node, port.id), after: { from: node.id, port: port.id }, drop: false })
    }
    if (key === "delete" || key === "backspace") {
      done()
      api.hold()
      const near = neighbour(graph, node, "up") ?? neighbour(graph, node, "down")
      actions.remove(node.id)
      if (near) focus(near.id)
      else surface.current?.focus()
    }
  }

  const onClick = (event: React.MouseEvent) => {
    if (outside(event) || wasDrag()) return
    const target = event.target as HTMLElement
    if (target.closest("[data-decide]")) return
    const id = target.closest<HTMLElement>("[data-node]")?.dataset.node
    const port = target.closest<HTMLElement>("[data-port]")?.dataset.port
    const node = findNode(graph, id)
    setEdge(target.closest<SVGElement>("[data-edge]")?.dataset.edge ?? null)
    if (node && port) {
      api.hold()
      return setAsking({ at: portPoint(node, port), after: { from: node.id, port }, drop: false })
    }
    if (!node) return actions.select(null)
    api.hold()
    setCursor(node.id)
    // Safari does not focus a button that is clicked.
    target.closest<HTMLElement>("[data-node-button]")?.focus({ preventScroll: true })
    onOpen(node.id)
  }

  const add = (kind: WorkflowKind, at?: Point) => {
    api.hold()
    const now = api.now()
    const box = surface.current
    if (!now || !box) return
    const screen = at ?? { x: box.clientWidth / 2, y: box.clientHeight / 2 }
    const point = toCanvas(now, screen)
    onAdd(kind, { at: { x: point.x - NODE_WIDTH / 2, y: point.y - NODE_HEIGHT / 2 } })
  }

  const source = linking && findNode(graph, linking.from)
  const start = linking && source && portPoint(source, linking.port)
  const screen = (point: Point) => (view ? { x: view.x + point.x * view.zoom, y: view.y + point.y * view.zoom } : point)

  return (
    <div data-slot="workflow-stage" className={cn("relative min-h-0 min-w-0 overflow-hidden bg-stage", className)}>
      <div
        ref={surface}
        role="application"
        aria-label="Workflow canvas"
        aria-roledescription="canvas"
        tabIndex={-1}
        data-editable={editable || undefined}
        className="absolute inset-0 cursor-grab touch-pan-x touch-pan-y overflow-hidden outline-none select-none [container-type:size] focus-within:touch-none active:cursor-grabbing"
        {...handlers}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          const id = (event.target as HTMLElement).closest<HTMLElement>("[data-node]")?.dataset.node
          if (id) setCursor(id)
        }}
      >
        <div
          data-detail={detail}
          className={cn("absolute top-0 left-0 size-0 origin-top-left", glide && "transition-transform duration-[420ms] ease-out-soft motion-reduce:transition-none")}
          style={style}
        >
          <svg aria-hidden className="pointer-events-none absolute top-0 left-0 size-px overflow-visible">
            {edges.map(({ id, points, state }) => {
              const end = points[points.length - 1]
              const before = points[points.length - 2]
              return <WorkflowEdgeLine key={id} id={editable ? id : undefined} d={pathOf(points)} state={state} selected={picked?.id === id} side={before && before.y === end.y ? Math.sign(before.x - end.x) : 0} end={end ? `${end.x},${end.y}` : "0,0"} />
            })}
            {start && linking && (
              <path
                d={pathOf([start, { x: start.x, y: Math.max(start.y + 18, (start.y + linking.to.y) / 2) }, { x: linking.to.x, y: Math.max(start.y + 18, (start.y + linking.to.y) / 2) }, linking.to])}
                className={cn("fill-none stroke-pick [stroke-linecap:round] [stroke-width:calc(2px/var(--zoom))]", linking.problem && "stroke-destructive")}
              />
            )}
            {moving && moving.guideX !== null && <path d={`M${moving.guideX} -9999V9999`} className="stroke-pick [stroke-width:calc(1px/var(--zoom))]" />}
            {moving && moving.guideY !== null && <path d={`M-9999 ${moving.guideY}H9999`} className="stroke-pick [stroke-width:calc(1px/var(--zoom))]" />}
          </svg>
          {graph.nodes.map((node) => {
            const at = moving?.id === node.id ? moving : node
            return (
              <WorkflowNodeCard
                key={node.id}
                node={node}
                x={at.x}
                y={at.y}
                {...facts.get(node.id)!}
                run={run?.steps[node.id]}
                running={!!run}
                selected={selectedId === node.id}
                focusable={tabId === node.id}
                moving={moving?.id === node.id}
                editable={editable}
                drop={dropState(node.id)}
                onDecide={onDecide}
              />
            )
          })}
          {picked && (
            <div className="absolute z-20 flex origin-center gap-1 rounded-full bg-card p-1 shadow-ring" style={{ left: midOf(picked.points).x, top: midOf(picked.points).y, transform: "translate(-50%, -50%) scale(calc(1 / var(--zoom)))" }} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => event.stopPropagation()}>
              <AddStepMenu onAdd={(kind) => (api.hold(), onAdd(kind, { after: picked.edge, on: picked.edge }))}>
                <Button variant="ghost" size="icon-sm" aria-label="Add a step here">
                  <CirclePlusIcon />
                </Button>
              </AddStepMenu>
              <Button variant="ghost" size="icon-sm" aria-label="Remove this connection" onClick={() => (actions.change(disconnect(graph, picked.id), undefined, "Connection removed"), surface.current?.focus())}>
                <Trash2Icon />
              </Button>
            </div>
          )}
          {asking && (
            <AddStepMenu
              open
              onOpenChange={(open) => !open && setAsking(null)}
              onAdd={(kind) => onAdd(kind, { after: asking.after, at: asking.drop ? { x: asking.at.x - NODE_WIDTH / 2, y: asking.at.y } : undefined })}
              finalFocus={() => surface.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(asking.after.from)}"] [data-node-button]`) ?? true}
            >
              <span aria-hidden className="absolute size-px" style={{ left: asking.at.x, top: asking.at.y + 14 }} />
            </AddStepMenu>
          )}
        </div>
        {linking && view && (linking.keyboard || linking.problem) && (
          <p
            aria-hidden
            className="pointer-events-none absolute top-0 left-0 z-30 w-max max-w-60 rounded-sm bg-foreground px-2.5 py-1.5 text-ui font-medium text-background"
            style={{ transform: `translate(max(8px, min(${screen(linking.to).x + 14}px, 100cqw - 256px)), ${Math.max(8, screen(linking.to).y + (linking.keyboard ? NODE_HEIGHT * view.zoom + 10 : -44))}px)` }}
          >
            {linking.problem ?? "Enter connects, arrows change the step"}
          </p>
        )}
      </div>

      <p
        aria-hidden
        data-on={hint > 0 || undefined}
        className="pointer-events-none absolute bottom-16 left-1/2 z-30 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full bg-foreground px-3 py-1.5 text-ui font-medium text-background opacity-0 transition-opacity duration-[220ms] data-on:opacity-100 motion-reduce:transition-none"
      >
        Click the canvas to scroll it, or hold {"\u2318"} or Ctrl to zoom
      </p>
      {editable && <StepPalette surface={surface} onAdd={add} className="absolute top-3 left-3 z-20" />}
      <ViewTools
        zoom={view?.zoom ?? null}
        editable={editable}
        onZoom={(factor) => api.zoom(factor)}
        onActualSize={() => api.zoomTo(1)}
        onFit={api.fit}
        onTidy={() => {
          actions.change(tidy(graph), undefined, "Layout tidied")
          api.fit()
        }}
      />
      {!graph.nodes.length && <p className="pointer-events-none absolute inset-0 grid place-content-center p-6 text-center text-ui text-muted-foreground">Add a trigger to start</p>}
    </div>
  )
}

export { WorkflowStage }
export type { StageHandle }
