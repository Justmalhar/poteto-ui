type WorkflowKind = "trigger" | "model" | "tool" | "condition" | "approval" | "loop"
type WorkflowBranch = { id: string; label: string }

type WorkflowNode = {
  id: string
  kind: WorkflowKind
  name: string
  /** Top left corner, in canvas units. One unit is one pixel at 100%. */
  x: number
  y: number
  /** What the person filled in, by field id. */
  values?: Record<string, string>
  /** Named ways out. A condition has two or more; an approval defaults to Approve and Decline. */
  branches?: WorkflowBranch[]
}

type WorkflowEdge = {
  from: string
  /** The way out it starts from: a branch id, "each" or "done" on a loop, and "out" on every other step. */
  port: string
  to: string
}

type WorkflowGraph = { nodes: WorkflowNode[]; edges: WorkflowEdge[] }

type WorkflowField = {
  id: string
  label: string
  /** Makes the field required. Says what to do while it is empty, such as "Choose a model". */
  missing?: string
  options?: string[]
  multiline?: boolean
  placeholder?: string
}

type WorkflowProblem = {
  id: string
  nodeId?: string
  fieldId?: string
  text: string
  /** The workflow cannot run until this is fixed. */
  blocks: boolean
}

type Port = { id: string; label?: string }
type PortRef = { from: string; port: string }

const DECISION: WorkflowBranch[] = [
  { id: "approve", label: "Approve" },
  { id: "decline", label: "Decline" },
]
const LOOP_PORTS: Port[] = [
  { id: "each", label: "Each round" },
  { id: "done", label: "When done" },
]
const SINGLE_PORT: Port[] = [{ id: "out" }]

function portsOf(node: WorkflowNode): Port[] {
  if (node.kind === "condition") return node.branches ?? []
  if (node.kind === "approval") return node.branches ?? DECISION
  return node.kind === "loop" ? LOOP_PORTS : SINGLE_PORT
}

const edgeId = (edge: WorkflowEdge) => `${edge.from}:${edge.port}:${edge.to}`
const nodeName = (node: WorkflowNode) => node.name.trim() || "Untitled step"
const findNode = (graph: WorkflowGraph, id: string | null | undefined) => graph.nodes.find((node) => node.id === id)

/** Every step that can be reached from these, themselves included. `wall` is reached but not passed. */
function reach(graph: WorkflowGraph, starts: string[], wall?: string) {
  const next = new Map<string, string[]>()
  for (const edge of graph.edges) next.set(edge.from, [...(next.get(edge.from) ?? []), edge.to])
  const seen = new Set(starts)
  for (const id of seen) if (id !== wall) for (const to of next.get(id) ?? []) seen.add(to)
  return seen
}

const targets = (graph: WorkflowGraph, from: string, port: string) =>
  graph.edges.filter((edge) => edge.from === from && edge.port === port).map((edge) => edge.to)

/** The steps a loop repeats. */
function loopBody(graph: WorkflowGraph, loopId: string) {
  const body = reach(graph, targets(graph, loopId, "each"), loopId)
  body.delete(loopId)
  return body
}

/** Edges that lead from inside a loop back to it. Without them the graph has no cycles. */
function backEdges(graph: WorkflowGraph) {
  const back = new Set<string>()
  for (const loop of graph.nodes) {
    if (loop.kind !== "loop") continue
    const body = loopBody(graph, loop.id)
    for (const edge of graph.edges) if (edge.to === loop.id && body.has(edge.from)) back.add(edgeId(edge))
  }
  return back
}

const triggerIds = (graph: WorkflowGraph) => graph.nodes.filter((node) => node.kind === "trigger").map((node) => node.id)

/** Why this connection cannot be made, or null when it can. */
function connectProblem(graph: WorkflowGraph, { from, port }: PortRef, to: string): string | null {
  const source = findNode(graph, from)
  const target = findNode(graph, to)
  if (!source || !target) return "That step is gone"
  if (from === to) return "A step cannot lead to itself"
  if (target.kind === "trigger") return "A trigger starts the workflow, so nothing leads to it"
  if (targets(graph, from, port).includes(to)) return "These two are already connected"
  if (!reach(graph, [to]).has(from)) return null
  if (target.kind === "loop" && loopBody(graph, to).has(from)) return null
  if (source.kind === "loop" && port === "each") {
    return reach(graph, triggerIds(graph), from).has(to) ? "This step runs before the loop, so it cannot be inside it" : null
  }
  return "This would go round forever. Use a Loop step to repeat"
}

function findProblems(graph: WorkflowGraph, fields: Record<WorkflowKind, WorkflowField[]>): WorkflowProblem[] {
  const problems: WorkflowProblem[] = []
  const triggers = triggerIds(graph)
  const reached = reach(graph, triggers)
  const back = backEdges(graph)
  if (!triggers.length) problems.push({ id: "trigger", text: "Add a trigger to start the workflow", blocks: true })
  for (const node of graph.nodes) {
    const add = (key: string, text: string, blocks = true, fieldId?: string) => problems.push({ id: `${node.id}:${key}`, nodeId: node.id, fieldId, text, blocks })
    for (const field of fields[node.kind]) if (field.missing && !node.values?.[field.id]?.trim()) add(field.id, field.missing, true, field.id)
    if (node.kind !== "trigger" && triggers.length && !reached.has(node.id)) add("reach", "Nothing leads here", false)
    if (node.kind === "trigger" && !targets(graph, node.id, "out").length) add("next", "Nothing happens after it")
    if (node.kind === "loop") {
      if (!targets(graph, node.id, "each").length) add("each", "Add a step to repeat")
      else if (!graph.edges.some((edge) => edge.to === node.id && back.has(edgeId(edge)))) add("back", "Connect the last repeated step back to this loop")
    }
    if (node.kind === "condition") {
      for (const branch of portsOf(node)) {
        if (!branch.label?.trim()) add(`name:${branch.id}`, "Name every branch", true, "branches")
        else if (!targets(graph, node.id, branch.id).length) add(`next:${branch.id}`, `${branch.label} leads nowhere`, false)
      }
    }
  }
  return problems.sort((a, b) => Number(b.blocks) - Number(a.blocks))
}

function freshId(taken: string[], prefix: string) {
  let n = taken.length + 1
  while (taken.includes(`${prefix}${n}`)) n++
  return `${prefix}${n}`
}

const connect = (graph: WorkflowGraph, edge: WorkflowEdge): WorkflowGraph => ({ ...graph, edges: [...graph.edges, edge] })
const disconnect = (graph: WorkflowGraph, id: string): WorkflowGraph => ({ ...graph, edges: graph.edges.filter((edge) => edgeId(edge) !== id) })
const patchNode = (graph: WorkflowGraph, id: string, patch: Partial<WorkflowNode>): WorkflowGraph => ({
  ...graph,
  nodes: graph.nodes.map((node) => (node.id === id ? { ...node, ...patch } : node)),
})

/** Adds a step. `after` connects it, and `on` puts it in the middle of that edge. */
function addNode(graph: WorkflowGraph, node: Omit<WorkflowNode, "id">, after?: PortRef, on?: WorkflowEdge) {
  const id = freshId(graph.nodes.map((n) => n.id), "step-")
  let next: WorkflowGraph = { ...graph, nodes: [...graph.nodes, { ...node, id }] }
  if (on) next = disconnect(next, edgeId(on))
  if (after) next = connect(next, { ...after, to: id })
  // The first step in a loop leads back to it, or the loop would never come round.
  if (after?.port === "each" && !on && findNode(graph, after.from)?.kind === "loop" && !loopBody(graph, after.from).size) next = connect(next, { from: id, port: portsOf({ ...node, id })[0].id, to: after.from })
  if (on) {
    const edge = { from: id, port: portsOf({ ...node, id })[0].id, to: on.to }
    if (!connectProblem(next, edge, on.to)) next = connect(next, edge)
  }
  return { graph: next, id }
}

/** Removes a step and joins its two neighbours when there is only one way to do so. */
function removeNode(graph: WorkflowGraph, id: string): WorkflowGraph {
  const into = graph.edges.filter((edge) => edge.to === id)
  const out = graph.edges.filter((edge) => edge.from === id)
  let next: WorkflowGraph = { nodes: graph.nodes.filter((node) => node.id !== id), edges: graph.edges.filter((edge) => edge.from !== id && edge.to !== id) }
  if (out.length === 1) for (const edge of into) if (!connectProblem(next, edge, out[0].to)) next = connect(next, { ...edge, to: out[0].to })
  return next
}

function removeBranch(graph: WorkflowGraph, node: WorkflowNode, branch: string): WorkflowGraph {
  const kept = patchNode(graph, node.id, { branches: portsOf(node).filter((port) => port.id !== branch) as WorkflowBranch[] })
  return { ...kept, edges: kept.edges.filter((edge) => edge.from !== node.id || edge.port !== branch) }
}

type History = { past: WorkflowGraph[]; future: WorkflowGraph[]; key?: string }
const EMPTY_HISTORY: History = { past: [], future: [] }

/** Remembers the graph before a change. Changes in a row with the same key, such as typing in one field, undo together. */
function record(history: History, before: WorkflowGraph, key?: string): History {
  if (key && key === history.key) return { ...history, future: [] }
  return { past: [...history.past.slice(-99), before], future: [], key }
}

/** Steps back or forward and returns the graph to show, or null at either end. */
function travel(history: History, now: WorkflowGraph, way: "undo" | "redo"): { history: History; graph: WorkflowGraph } | null {
  const { past, future } = history
  if (way === "undo") return past.length ? { graph: past[past.length - 1], history: { past: past.slice(0, -1), future: [now, ...future] } } : null
  return future.length ? { graph: future[0], history: { past: [...past, now], future: future.slice(1) } } : null
}

export {
  EMPTY_HISTORY,
  addNode,
  backEdges,
  connect,
  connectProblem,
  disconnect,
  edgeId,
  findNode,
  findProblems,
  freshId,
  loopBody,
  nodeName,
  patchNode,
  portsOf,
  reach,
  record,
  removeBranch,
  removeNode,
  targets,
  travel,
  triggerIds,
}
export type { History, Port, PortRef, WorkflowBranch, WorkflowEdge, WorkflowField, WorkflowGraph, WorkflowKind, WorkflowNode, WorkflowProblem }
