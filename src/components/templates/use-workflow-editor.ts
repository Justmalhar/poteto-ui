"use client"

import * as React from "react"
import { EMPTY_HISTORY, addNode, connect, connectProblem, findNode, nodeName, record, removeNode, targets, travel, type PortRef, type WorkflowEdge, type WorkflowGraph, type WorkflowKind } from "@/components/templates/workflow-canvas-graph"
import { KINDS } from "@/components/templates/workflow-canvas-kinds"
import { freeSpot, placeAfter, type Point } from "@/components/templates/workflow-canvas-view"

type AddPlace = { at?: Point; after?: PortRef; on?: WorkflowEdge }

/** The graph lives with the host. This keeps what the host has no use for: undo, the selection and what to announce. */
function useWorkflowEditor(graph: WorkflowGraph, onGraphChange: ((graph: WorkflowGraph) => void) | undefined, defaultSelectedId: string | null) {
  const [history, setHistory] = React.useState(EMPTY_HISTORY)
  const [selectedId, select] = React.useState(defaultSelectedId)
  const [message, say] = React.useState("")
  const latest = React.useRef({ graph, history, onGraphChange })
  React.useLayoutEffect(() => {
    latest.current = { graph, history, onGraphChange }
  })

  // Every action reads the latest graph here, so none of them changes identity and no step renders for it.
  const actions = React.useMemo(() => {
    const change = (next: WorkflowGraph, key?: string, message?: string) => {
      const now = latest.current
      if (!now.onGraphChange || next === now.graph) return
      setHistory(record(now.history, now.graph, key))
      now.onGraphChange(next)
      if (message) say(message)
    }
    const go = (way: "undo" | "redo") => {
      const now = latest.current
      const step = now.onGraphChange && travel(now.history, now.graph, way)
      if (!step) return say(way === "undo" ? "Nothing to undo" : "Nothing to redo")
      setHistory(step.history)
      now.onGraphChange?.(step.graph)
      select((id) => (findNode(step.graph, id) ? id : null))
      say(way === "undo" ? "Undone" : "Redone")
    }
    return {
      change,
      select,
      say,
      undo: () => go("undo"),
      redo: () => go("redo"),
      /** Adds a step and selects it. After a way out that already leads somewhere, it goes in between. */
      add: (kind: WorkflowKind, { at, after, on }: AddPlace) => {
        const now = latest.current.graph
        const between = on ?? (after && !at && targets(now, after.from, after.port).length === 1 ? { ...after, to: targets(now, after.from, after.port)[0] } : undefined)
        const place = after && !at ? placeAfter(now, after, between) : { graph: now, at: freeSpot(now.nodes, at ?? { x: 0, y: 0 }) }
        const { start } = KINDS[kind]
        const added = addNode(place.graph, { kind, name: KINDS[kind].label, ...start, ...place.at }, kind === "trigger" ? undefined : after, kind === "trigger" ? undefined : between)
        change(added.graph, undefined, `${start.name} added`)
        select(added.id)
        return added.id
      },
      /** Connects two steps, or says why it cannot. */
      connect: (from: PortRef, to: string) => {
        const now = latest.current.graph
        const problem = connectProblem(now, from, to)
        if (problem) say(problem)
        else change(connect(now, { ...from, to }), undefined, `Connected to ${nodeName(findNode(now, to)!)}`)
        return !problem
      },
      remove: (id: string) => {
        const node = findNode(latest.current.graph, id)
        if (!node) return
        change(removeNode(latest.current.graph, id), undefined, `${nodeName(node)} deleted. Undo brings it back`)
        select(null)
      },
    }
  }, [])

  return { ...actions, actions, selectedId, message, canUndo: history.past.length > 0, canRedo: history.future.length > 0 }
}

type WorkflowActions = ReturnType<typeof useWorkflowEditor>["actions"]

export { useWorkflowEditor }
export type { AddPlace, WorkflowActions }
