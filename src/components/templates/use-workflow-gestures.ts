"use client"

import * as React from "react"
import { connectProblem, findNode, portsOf, targets, type PortRef, type WorkflowGraph } from "@/components/templates/workflow-canvas-graph"
import type { WorkflowActions } from "@/components/templates/use-workflow-editor"
import type { ViewportApi } from "@/components/templates/use-workflow-viewport"
import { boxOf, centerX, nearest, snapNode, toCanvas, type Direction, type Point } from "@/components/templates/workflow-canvas-view"

type Moving = { id: string; x: number; y: number; guideX: number | null; guideY: number | null }
/** A connection being drawn, by pointer or by keyboard. */
type Linking = PortRef & { to: Point; over: string | null; problem: string | null; keyboard: boolean }
type Asking = { at: Point; after: PortRef; drop: boolean }

type Gesture =
  | { kind: "pan" }
  | { kind: "node"; id: string; grab: Point }
  | { kind: "port"; ref: PortRef }

const SLOP = 4

/** Presses, drags and pinches on the canvas. One listener serves every step, found by its data attributes. */
function useWorkflowGestures({ surface, graph, editable, viewport, actions }: { surface: React.RefObject<HTMLElement | null>; graph: WorkflowGraph; editable: boolean; viewport: ViewportApi; actions: WorkflowActions }) {
  const [moving, setMoving] = React.useState<Moving | null>(null)
  const [linking, setLinking] = React.useState<Linking | null>(null)
  const [asking, setAsking] = React.useState<Asking | null>(null)
  const pointers = React.useRef(new Map<number, Point>())
  const gesture = React.useRef<(Gesture & { from: Point; started: boolean }) | null>(null)
  const dragged = React.useRef(false)

  const local = (event: { clientX: number; clientY: number }): Point => {
    const box = surface.current!.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }
  const linkTo = (ref: PortRef, to: Point): Linking => {
    const over = graph.nodes.findLast((node) => {
      const box = boxOf(node)
      return to.x > box.x - 12 && to.x < box.x + box.w + 12 && to.y > box.y - 16 && to.y < box.y + box.h + 12
    })
    return { ...ref, to, over: over?.id ?? null, problem: over && over.id !== ref.from ? connectProblem(graph, ref, over.id) : null, keyboard: false }
  }
  const stop = () => {
    gesture.current = null
    setMoving(null)
    setLinking(null)
  }

  const onPointerDown = (event: React.PointerEvent) => {
    if ((event.button !== 0 && event.button !== 1) || !event.currentTarget.contains(event.target as Node)) return
    const target = event.target as HTMLElement
    const at = local(event)
    // A first finger or a mouse starts over, in case an earlier release happened outside.
    if (event.isPrimary) pointers.current.clear()
    pointers.current.set(event.pointerId, at)
    dragged.current = false
    if (pointers.current.size > 1) return stop()
    if (target.closest("[data-decide]")) return
    const nodeId = target.closest<HTMLElement>("[data-node]")?.dataset.node
    const port = target.closest<HTMLElement>("[data-port]")?.dataset.port
    const node = findNode(graph, nodeId)
    const view = viewport.now()
    const base = { from: at, started: false }
    if (editable && node && port) gesture.current = { ...base, kind: "port", ref: { from: node.id, port } }
    else if (editable && node && view && event.button === 0) {
      const point = toCanvas(view, at)
      gesture.current = { ...base, kind: "node", id: node.id, grab: { x: point.x - node.x, y: point.y - node.y } }
    } else gesture.current = { ...base, kind: "pan" }
  }

  const onPointerMove = (event: React.PointerEvent) => {
    const before = pointers.current.get(event.pointerId)
    if (!before) return
    const at = local(event)
    if (pointers.current.size === 2) {
      const other = [...pointers.current].find(([id]) => id !== event.pointerId)![1]
      const spread = (p: Point) => Math.hypot(p.x - other.x, p.y - other.y)
      viewport.pan((at.x - before.x) / 2, (at.y - before.y) / 2)
      viewport.zoom(spread(at) / Math.max(1, spread(before)), { x: (at.x + other.x) / 2, y: (at.y + other.y) / 2 })
      pointers.current.set(event.pointerId, at)
      dragged.current = true
      return
    }
    pointers.current.set(event.pointerId, at)
    const now = gesture.current
    if (!now) return
    if (!now.started) {
      if (Math.hypot(at.x - now.from.x, at.y - now.from.y) < SLOP) return
      now.started = true
      dragged.current = true
      surface.current?.setPointerCapture(event.pointerId)
      viewport.hold()
    }
    const view = viewport.now()
    if (now.kind === "pan") return viewport.pan(at.x - before.x, at.y - before.y)
    if (!view) return
    const point = toCanvas(view, at)
    if (now.kind === "port") return setLinking(linkTo(now.ref, point))
    const node = findNode(graph, now.id)
    if (node) setMoving({ id: node.id, ...snapNode(node, { x: point.x - now.grab.x, y: point.y - now.grab.y }, graph.nodes, event.altKey ? 0 : 6 / view.zoom) })
  }

  const onPointerUp = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId)
    const now = gesture.current
    if (now?.started && now.kind === "node" && moving) {
      const { x, y } = moving
      actions.change({ ...graph, nodes: graph.nodes.map((node) => (node.id === moving.id ? { ...node, x, y } : node)) })
    }
    if (now?.started && now.kind === "port" && linking) {
      if (linking.over === linking.from) actions.say("Not connected")
      else if (linking.over) actions.connect(now.ref, linking.over)
      else setAsking({ at: linking.to, after: now.ref, drop: true })
    }
    stop()
  }

  const onPointerCancel = (event: React.PointerEvent) => {
    pointers.current.delete(event.pointerId)
    stop()
  }

  const aim = (link: PortRef, overId: string): Linking => {
    const over = findNode(graph, overId)!
    const problem = connectProblem(graph, link, overId)
    const port = portsOf(findNode(graph, link.from)!).find((p) => p.id === link.port)?.label
    actions.say(`${port ? `${port} to` : "To"} ${over.name}. ${problem ?? "Enter connects"}`)
    viewport.show(overId)
    return { from: link.from, port: link.port, to: { x: centerX(over), y: over.y }, over: overId, problem, keyboard: true }
  }

  /** Starts a connection from the keyboard. Pressing the key again moves on to the next way out. */
  const startLink = (id: string) => {
    const node = findNode(graph, id)
    const ports = node ? portsOf(node) : []
    if (!node || !ports.length) return
    const free = Math.max(0, ports.findIndex((port) => !targets(graph, id, port.id).length))
    const index = linking?.keyboard ? (ports.findIndex((port) => port.id === linking.port) + 1) % ports.length : free
    const ref = { from: id, port: ports[index].id }
    const others = graph.nodes.filter((other) => other.id !== id).sort((a, b) => Math.hypot(centerX(a) - centerX(node), a.y - node.y) - Math.hypot(centerX(b) - centerX(node), b.y - node.y))
    const first = (linking?.keyboard && linking.over) || (others.find((other) => !connectProblem(graph, ref, other.id)) ?? others[0])?.id
    if (first) setLinking(aim(ref, first))
  }
  const moveLink = (way: Direction) => {
    const over = findNode(graph, linking?.over)
    const next = over && nearest(graph.nodes.filter((node) => node.id !== linking!.from), over, way)
    if (next) setLinking(aim(linking!, next.id))
  }
  const endLink = (commit: boolean) => {
    if (!linking) return
    if (!commit) actions.say("Not connected")
    if (!commit || (linking.over && actions.connect(linking, linking.over))) setLinking(null)
  }

  return {
    moving,
    linking,
    asking,
    setAsking,
    startLink,
    moveLink,
    endLink,
    /** A drag ends with a click the browser still sends. */
    wasDrag: () => dragged.current,
    handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
  }
}

export { useWorkflowGestures }
export type { Asking, Linking, Moving }
