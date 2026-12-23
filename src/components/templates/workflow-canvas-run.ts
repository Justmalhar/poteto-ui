import type { Status } from "@/components/ui/status-icon"
import { backEdges, edgeId, findNode, portsOf, reach, targets, triggerIds, type Port, type WorkflowEdge, type WorkflowGraph, type WorkflowNode } from "@/components/templates/workflow-canvas-graph"

type WorkflowStepStatus = Exclude<Status, "warning">

type WorkflowStepRun = {
  status: WorkflowStepStatus
  /** Seconds spent, over every try and every round. */
  seconds?: number
  /** US dollars. */
  cost?: number
  /** The try it is on, or finished on. 2 means it was retried once. */
  attempt?: number
  attempts?: number
  round?: number
  rounds?: number
  /** The way out it took: a branch id. */
  branch?: string
  /** What it returned, in plain text. */
  output?: string
  error?: string
  /** What a person is asked while the status is "waiting". */
  question?: string
}

type WorkflowRun = {
  /** Such as "Run 1,284". */
  name?: string
  status: Exclude<WorkflowStepStatus, "queued" | "skipped">
  seconds: number
  /** Defaults to the sum of the steps. */
  cost?: number
  /** By step id. A step without an entry has not been reached. */
  steps: Record<string, WorkflowStepRun | undefined>
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 4 })
const formatCost = (cost: number) => usd.format(cost)
function formatSeconds(seconds: number) {
  if (seconds < 9.95) return `${seconds.toFixed(1)}s`
  const whole = Math.round(seconds)
  if (whole < 60) return `${whole}s`
  return whole < 3600 ? `${Math.floor(whole / 60)}m ${whole % 60}s` : `${Math.floor(whole / 3600)}h ${Math.floor((whole % 3600) / 60)}m`
}

const runCost = (run: WorkflowRun) => run.cost ?? Object.values(run.steps).reduce((sum, step) => sum + (step?.cost ?? 0), 0)
const isLive = (run: WorkflowRun | undefined) => run?.status === "running" || run?.status === "waiting"

type EdgeState = "idle" | "taken" | "live" | "skipped"

/** What an edge shows during a run. "live" is the one the run came down to reach a step that is working now. */
function edgeState(edge: WorkflowEdge, run: WorkflowRun | undefined, back: boolean): EdgeState {
  if (!run) return "idle"
  const from = run.steps[edge.from]
  const to = run.steps[edge.to]
  if (!from) return "idle"
  if (from.status === "skipped") return "skipped"
  // A loop goes round before it is done, so its first way out counts from the first round.
  if (edge.port === "each" && from.round) return to?.status === "running" || to?.status === "waiting" ? "live" : "taken"
  if (back) return from.status === "done" && (to?.round ?? 0) > 1 ? "taken" : "idle"
  if (from.status !== "done") return "idle"
  if (from.branch !== undefined && from.branch !== edge.port) return "skipped"
  return to?.status === "running" || to?.status === "waiting" ? "live" : "taken"
}

type Lane = { port: Port | null; items: OutlineItem[]; end: "merge" | "end" | "loop" | { goesTo: WorkflowNode } }
type OutlineItem = { node: WorkflowNode; lanes: Lane[] }

/** The graph in run order, with what happens on each branch nested under the step that decides. */
function outline(graph: WorkflowGraph): { items: OutlineItem[]; loose: OutlineItem[] } {
  const back = backEdges(graph)
  const forward: WorkflowGraph = { nodes: graph.nodes, edges: graph.edges.filter((edge) => !back.has(edgeId(edge))) }
  const shown = new Set<string>()

  // Where branches meet again: the first step most of them lead to.
  const meeting = (starts: string[]): string | undefined => {
    const sets = starts.map((id) => reach(forward, [id]))
    const count = new Map<string, number>()
    for (const set of sets) for (const id of set) count.set(id, (count.get(id) ?? 0) + 1)
    const most = Math.max(0, ...count.values())
    if (most < 2) return
    const shared = [...count].filter(([, n]) => n === most).map(([id]) => id)
    return shared.find((id) => !shared.some((other) => other !== id && reach(forward, [other]).has(id)))
  }

  const walk = (start: string | undefined, stops: Set<string>): Omit<Lane, "port"> => {
    const items: OutlineItem[] = []
    let id = start
    while (id) {
      const node = findNode(graph, id)
      if (!node) break
      if (stops.has(id)) return { items, end: "merge" }
      if (shown.has(id)) return { items, end: { goesTo: node } }
      shown.add(id)
      const item: OutlineItem = { node, lanes: [] }
      items.push(item)
      const ports = portsOf(node)
      const next = (port: Port) => targets(forward, node.id, port.id)
      if (node.kind === "loop") {
        const [each, done] = ports
        const after = next(done)
        for (const to of next(each).length ? next(each) : [undefined]) item.lanes.push({ port: each, ...walk(to, new Set([...stops, ...after])) })
        id = after[0]
        continue
      }
      const ways = ports.flatMap((port) => (next(port).length ? next(port) : [undefined]).map((to) => ({ port: port.label === undefined ? null : port, to })))
      if (ways.length === 1 && !ways[0].port) {
        id = ways[0].to
        if (!id) return { items, end: graph.edges.some((edge) => edge.from === node.id) ? "loop" : "end" }
        continue
      }
      const meet = meeting(ways.flatMap((way) => way.to ?? []))
      for (const { port, to } of ways) {
        const lane = walk(to, meet ? new Set([...stops, meet]) : stops)
        // The way back to a loop is not in the forward graph, so it looks like an end.
        const loops = !to && graph.edges.some((edge) => edge.from === node.id && edge.port === (port?.id ?? "out"))
        item.lanes.push({ port, ...lane, ...(loops && { end: "loop" as const }) })
      }
      if (!meet) return { items, end: "merge" }
      id = meet
    }
    return { items, end: "end" }
  }

  const items = triggerIds(graph).flatMap((id) => walk(id, new Set()).items)
  const loose: OutlineItem[] = []
  for (const node of graph.nodes) {
    const led = forward.edges.some((edge) => edge.to === node.id && !shown.has(edge.from))
    if (!shown.has(node.id) && !led) loose.push(...walk(node.id, new Set()).items)
  }
  return { items, loose }
}

export { edgeState, formatCost, formatSeconds, isLive, outline, runCost }
export type { EdgeState, Lane, OutlineItem, WorkflowRun, WorkflowStepRun, WorkflowStepStatus }
