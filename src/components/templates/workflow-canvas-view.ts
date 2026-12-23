import { backEdges, edgeId, findNode, portsOf, reach, triggerIds, type PortRef, type WorkflowEdge, type WorkflowGraph, type WorkflowNode } from "@/components/templates/workflow-canvas-graph"

type Point = { x: number; y: number }
type Box = Point & { w: number; h: number }
type Size = { w: number; h: number }
type View = Point & { zoom: number }

const NODE_WIDTH = 240
const NODE_HEIGHT = 56
const BRANCH_WIDTH = 108
/** Named ways out hang below the step as pills: 6 of air, then 24 of pill. */
const PILL_TOP = NODE_HEIGHT + 6
const PILL_HEIGHT = 24
const RANK = 116
const COLUMN = 24
const GRID = 4
const TURN = 10
const MIN_ZOOM = 0.25
const MAX_ZOOM = 2

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const snapTo = (value: number) => Math.round(value / GRID) * GRID

const widthOf = (node: WorkflowNode) => Math.max(NODE_WIDTH, portsOf(node).length * BRANCH_WIDTH)
const boxOf = (node: WorkflowNode): Box => ({ x: node.x, y: node.y, w: widthOf(node), h: NODE_HEIGHT })
const centerX = (node: WorkflowNode) => node.x + widthOf(node) / 2

/** Where a way out leaves the step, measured from its left edge. */
function portX(node: WorkflowNode, port: string) {
  const ports = portsOf(node)
  const index = Math.max(0, ports.findIndex((p) => p.id === port))
  return ((index + 0.5) * widthOf(node)) / Math.max(1, ports.length)
}
const hasPills = (node: WorkflowNode) => portsOf(node)[0]?.label !== undefined
const portPoint = (node: WorkflowNode, port: string): Point => ({ x: node.x + portX(node, port), y: node.y + NODE_HEIGHT })

function boundsOf(nodes: WorkflowNode[]): Box {
  if (!nodes.length) return { x: 0, y: 0, w: NODE_WIDTH, h: NODE_HEIGHT }
  const left = Math.min(...nodes.map((n) => n.x))
  const top = Math.min(...nodes.map((n) => n.y))
  const right = Math.max(...nodes.map((n) => n.x + widthOf(n)))
  const bottom = Math.max(...nodes.map((n) => n.y + (hasPills(n) ? PILL_TOP + PILL_HEIGHT : NODE_HEIGHT)))
  return { x: left, y: top, w: right - left, h: bottom - top }
}

const crosses = (a: Point, b: Point, box: Box, air: number) =>
  Math.max(a.x, b.x) > box.x - air && Math.min(a.x, b.x) < box.x + box.w + air && Math.max(a.y, b.y) > box.y - air && Math.min(a.y, b.y) < box.y + box.h + air

const lengthOf = (points: Point[]) => points.slice(1).reduce((sum, p, i) => sum + Math.abs(p.x - points[i].x) + Math.abs(p.y - points[i].y), 0)

/** The corners of an edge. Straight down when it can, then one jog, then around whatever is in the way. */
function routeEdge(graph: WorkflowGraph, edge: WorkflowEdge, back = false): Point[] {
  const source = findNode(graph, edge.from)
  const target = findNode(graph, edge.to)
  if (!source || !target) return []
  const start = portPoint(source, edge.port)
  const exit = start.y + (hasPills(source) ? PILL_TOP - NODE_HEIGHT + PILL_HEIGHT + 12 : 18)
  const others = graph.nodes.filter((n) => n !== source && n !== target).map(boxOf)

  if (back) {
    // The way back runs up the outside and enters the loop from the side, so it reads as a loop.
    const side = centerX(source) >= centerX(target) ? 1 : -1
    const span = [source, target, ...graph.nodes.filter((n) => n !== source && n !== target && n.y > target.y - RANK / 2 && n.y < source.y + RANK / 2 && (centerX(n) - centerX(target)) * side > 0 && Math.abs(centerX(n) - centerX(source)) < NODE_WIDTH / 2)]
    const lane = side > 0 ? Math.max(...span.map((n) => n.x + widthOf(n))) + 20 : Math.min(...span.map((n) => n.x)) - 20
    const y = target.y + NODE_HEIGHT / 2
    return [start, { x: start.x, y: exit }, { x: lane, y: exit }, { x: lane, y }, { x: side > 0 ? target.x + widthOf(target) : target.x, y }]
  }

  const end = { x: centerX(target), y: target.y }
  const entry = end.y - 18
  const cost = (points: Point[]) => {
    let hits = 0
    for (let i = 1; i < points.length; i++) for (const box of others) if (crosses(points[i - 1], points[i], box, 8)) hits++
    return hits * 10_000 + lengthOf(points) + points.length
  }
  const jog = (y: number) => [start, { x: start.x, y }, { x: end.x, y }, end]
  const options: Point[][] = []
  if (entry >= exit) {
    // A few units off is not worth a kink.
    if (Math.abs(start.x - end.x) < 6) options.push([start, { x: start.x, y: end.y }])
    options.push(jog(entry), jog(exit), jog((entry + exit) / 2))
  }
  let best = options.sort((a, b) => cost(a) - cost(b))[0]
  if (!best || cost(best) >= 10_000) {
    const near = [boxOf(source), boxOf(target), ...others.filter((box) => box.y + box.h > Math.min(start.y, end.y) - RANK && box.y < Math.max(start.y, end.y) + RANK)]
    for (const x of near.flatMap((box) => [box.x - 16, box.x + box.w + 16])) {
      const around = [start, { x: start.x, y: exit }, { x, y: exit }, { x, y: entry }, { x: end.x, y: entry }, end]
      if (!best || cost(around) < cost(best)) best = around
    }
  }
  return best
}

/** A path through the corners, each rounded as far as its two sides allow. */
function pathOf(points: Point[]) {
  if (points.length < 2) return ""
  let d = `M${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]]
    const before = Math.hypot(b.x - a.x, b.y - a.y)
    const after = Math.hypot(c.x - b.x, c.y - b.y)
    const r = Math.min(TURN, before / 2, after / 2)
    if (r < 0.5) continue
    d += `L${b.x + ((a.x - b.x) / before) * r} ${b.y + ((a.y - b.y) / before) * r}Q${b.x} ${b.y} ${b.x + ((c.x - b.x) / after) * r} ${b.y + ((c.y - b.y) / after) * r}`
  }
  const last = points[points.length - 1]
  return `${d}L${last.x} ${last.y}`
}

/** The middle of the longest stretch, where controls for an edge fit best. */
function midOf(points: Point[]): Point {
  let best = 0
  let mid = points[0] ?? { x: 0, y: 0 }
  for (let i = 1; i < points.length; i++) {
    const length = lengthOf([points[i - 1], points[i]])
    if (length > best) [best, mid] = [length, { x: (points[i - 1].x + points[i].x) / 2, y: (points[i - 1].y + points[i].y) / 2 }]
  }
  return mid
}

const PAD = 20
/** The view tools float over the bottom of the canvas. */
const FOOT = 40

function fitView(bounds: Box, size: Size): View {
  const zoom = clamp(Math.min((size.w - PAD * 2) / bounds.w, (size.h - PAD * 2 - FOOT) / bounds.h, 1), MIN_ZOOM, MAX_ZOOM)
  return { zoom, x: size.w / 2 - (bounds.x + bounds.w / 2) * zoom, y: (size.h - FOOT) / 2 - (bounds.y + bounds.h / 2) * zoom }
}

/** The same fit written in CSS, for the first paint, before anything can be measured. Needs a size container around it. */
function fitStyle(bounds: Box): Record<string, string> {
  const ratio = (room: string, length: number) => `tan(atan2(${room}, ${length}px))`
  return {
    "--zoom": `clamp(${MIN_ZOOM}, min(${ratio(`100cqw - ${PAD * 2}px`, bounds.w)}, ${ratio(`100cqh - ${PAD * 2 + FOOT}px`, bounds.h)}, 1), 1)`,
    transform: `translate(calc(50cqw - ${bounds.x + bounds.w / 2}px * var(--zoom)), calc(50cqh - ${FOOT / 2}px - ${bounds.y + bounds.h / 2}px * var(--zoom))) scale(var(--zoom))`,
  }
}

/** Zooms while the canvas point under `at` stays where it is. */
function zoomAt(view: View, factor: number, at: Point): View {
  const zoom = clamp(view.zoom * factor, MIN_ZOOM, MAX_ZOOM)
  const k = zoom / view.zoom
  return { zoom, x: at.x - (at.x - view.x) * k, y: at.y - (at.y - view.y) * k }
}

const toCanvas = (view: View, at: Point): Point => ({ x: (at.x - view.x) / view.zoom, y: (at.y - view.y) / view.zoom })

/** Stops a pan before the last of the graph leaves the canvas. */
function keepInSight(view: View, bounds: Box, size: Size): View {
  const keep = 72
  return {
    zoom: view.zoom,
    x: clamp(view.x, keep - (bounds.x + bounds.w) * view.zoom, size.w - keep - bounds.x * view.zoom),
    y: clamp(view.y, keep - (bounds.y + bounds.h) * view.zoom, size.h - keep - bounds.y * view.zoom),
  }
}

/** Moves the view as little as it takes to show a step whole. */
function reveal(view: View, node: WorkflowNode, size: Size): View {
  const box = boxOf(node)
  const shift = (from: number, length: number, room: number) => {
    const start = from * view.zoom
    const end = (from + length) * view.zoom
    return { min: PAD - start, max: room - PAD - end }
  }
  const move = (now: number, { min, max }: { min: number; max: number }) => (max < min ? min : clamp(now, min, max))
  return { zoom: view.zoom, x: move(view.x, shift(box.x, box.w, size.w)), y: move(view.y, shift(box.y, box.h + PILL_HEIGHT, size.h - FOOT)) }
}

/** Lines a moved step up with another one nearby. Returns the lines to draw. */
function snapNode(node: WorkflowNode, at: Point, nodes: WorkflowNode[], reachOf: number) {
  const half = widthOf(node) / 2
  const others = nodes.filter((n) => n.id !== node.id)
  const near = (value: number, all: number[]) => all.reduce<number | null>((best, v) => (Math.abs(v - value) <= reachOf && (best === null || Math.abs(v - value) < Math.abs(best - value)) ? v : best), null)
  const x = near(at.x + half, others.map(centerX))
  const y = near(at.y, others.map((n) => n.y))
  return { x: x === null ? snapTo(at.x) : x - half, y: y ?? snapTo(at.y), guideX: x, guideY: y === null ? null : y + NODE_HEIGHT / 2 }
}

/** The nearest free place at or beside a point, so a new step never lands on another one. */
function freeSpot(nodes: WorkflowNode[], at: Point, width = NODE_WIDTH): Point {
  const taken = (x: number) => nodes.some((n) => x < n.x + widthOf(n) + 16 && x + width + 16 > n.x && at.y < n.y + NODE_HEIGHT + 24 && at.y + NODE_HEIGHT + 24 > n.y)
  for (let i = 0; i < 40; i++) {
    const x = at.x + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 64
    if (!taken(x)) return { x: snapTo(x), y: snapTo(at.y) }
  }
  return at
}

/** Where a step that follows this way out goes. A step put into an edge pushes everything below it down a row. */
function placeAfter(graph: WorkflowGraph, after: PortRef, on?: WorkflowEdge): { graph: WorkflowGraph; at: Point } {
  const source = findNode(graph, after.from)
  if (!source) return { graph, at: { x: 0, y: 0 } }
  const start = portPoint(source, after.port)
  const y = source.y + RANK
  const target = on && findNode(graph, on.to)
  const back = backEdges(graph)
  if (!target || back.has(edgeId(on)) || target.y >= y + RANK) return { graph, at: freeSpot(graph.nodes, { x: start.x - NODE_WIDTH / 2, y }) }
  const below = reach({ ...graph, edges: graph.edges.filter((edge) => !back.has(edgeId(edge))) }, [target.id])
  const shift = y + RANK - target.y
  const moved = { ...graph, nodes: graph.nodes.map((node) => (below.has(node.id) ? { ...node, y: node.y + shift } : node)) }
  return { graph: moved, at: freeSpot(moved.nodes, { x: start.x - NODE_WIDTH / 2, y }) }
}

type Direction = "up" | "down" | "left" | "right"

/** The closest step in a direction, whether or not an edge leads there. */
function nearest(nodes: WorkflowNode[], node: WorkflowNode, way: Direction): WorkflowNode | undefined {
  const flat = way === "left" || way === "right"
  const side = way === "right" || way === "down" ? 1 : -1
  const gap = (n: WorkflowNode) => ({ x: centerX(n) - centerX(node), y: n.y - node.y })
  const score = (n: WorkflowNode) => Math.abs(gap(n).x) * (flat ? 1 : 3) + Math.abs(gap(n).y) * (flat ? 3 : 1)
  return nodes.filter((n) => (flat ? gap(n).x : gap(n).y) * side > 8).sort((a, b) => score(a) - score(b))[0]
}

/** The step an arrow key goes to. Up and down follow the edges; left and right go to the nearest step on that side. */
function neighbour(graph: WorkflowGraph, node: WorkflowNode, way: Direction): WorkflowNode | undefined {
  const x = centerX(node)
  if (way === "up" || way === "down") {
    const back = backEdges(graph)
    const linked = graph.edges.filter((e) => (way === "down" ? e.from : e.to) === node.id).sort((a, b) => Number(back.has(edgeId(a))) - Number(back.has(edgeId(b))))
    const forward = linked.filter((e) => !back.has(edgeId(e)))
    const nodes = (forward.length ? forward : linked).map((e) => findNode(graph, way === "down" ? e.to : e.from)!)
    return nodes.sort((a, b) => Math.abs(centerX(a) - x) - Math.abs(centerX(b) - x))[0]
  }
  return nearest(graph.nodes, node, way)
}

/** Lays the graph out from top to bottom, each step under the ones that lead to it. */
function tidy(graph: WorkflowGraph): WorkflowGraph {
  const back = backEdges(graph)
  const edges = graph.edges.filter((edge) => !back.has(edgeId(edge)))
  const byId = new Map(graph.nodes.map((node) => [node.id, node]))
  const waits = new Map(graph.nodes.map((node) => [node.id, edges.filter((edge) => edge.to === node.id).length]))
  const rank = new Map<string, number>()
  const queue = [...triggerIds(graph), ...graph.nodes.filter((n) => n.kind !== "trigger" && !waits.get(n.id)).map((n) => n.id)]
  for (const id of queue) rank.set(id, 0)
  for (const id of queue) {
    for (const edge of edges) {
      if (edge.from !== id) continue
      rank.set(edge.to, Math.max(rank.get(edge.to) ?? 0, rank.get(id)! + 1))
      waits.set(edge.to, waits.get(edge.to)! - 1)
      if (!waits.get(edge.to)) queue.push(edge.to)
    }
  }
  const x = new Map<string, number>()
  const rows: WorkflowNode[][] = []
  for (const id of queue) (rows[rank.get(id)!] ??= []).push(byId.get(id)!)
  for (const row of rows) {
    const wanted = new Map(row.map((node) => {
      const from = edges.filter((edge) => edge.to === node.id).map((edge) => x.get(edge.from)! + portX(byId.get(edge.from)!, edge.port))
      return [node.id, from.length ? from.reduce((a, b) => a + b, 0) / from.length : null]
    }))
    row.sort((a, b) => (wanted.get(a.id) ?? Infinity) - (wanted.get(b.id) ?? Infinity) || 0)
    let edge = -Infinity
    let drift = 0
    for (const node of row) {
      const want = (wanted.get(node.id) ?? (edge === -Infinity ? 0 : edge + widthOf(node))) - widthOf(node) / 2
      const left = Math.max(want, edge)
      drift += left - want
      x.set(node.id, left)
      edge = left + widthOf(node) + COLUMN
    }
    for (const node of row) x.set(node.id, x.get(node.id)! - drift / row.length)
  }
  return { ...graph, nodes: graph.nodes.map((node) => ({ ...node, x: snapTo((x.get(node.id) ?? node.x) + widthOf(node) / 2) - widthOf(node) / 2, y: (rank.get(node.id) ?? 0) * RANK })) }
}

export { MAX_ZOOM, MIN_ZOOM, NODE_HEIGHT, NODE_WIDTH, PILL_HEIGHT, PILL_TOP, RANK, boundsOf, boxOf, centerX, fitStyle, fitView, freeSpot, hasPills, keepInSight, midOf, nearest, neighbour, pathOf, placeAfter, portPoint, portX, reveal, routeEdge, snapNode, tidy, toCanvas, widthOf, zoomAt }
export type { Box, Direction, Point, Size, View }
