"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { DatabaseIcon, ListIcon, SplitIcon, TriangleAlertIcon, UserIcon, WorkflowIcon, XIcon, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Skeleton } from "@/components/ui/skeleton"
import { STATUS_LABELS, StatusIcon, type Status } from "@/components/ui/status-icon"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  AnswerCard,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"
import { layoutDiagram, loopRoom, rankNodes, type Direction } from "@/components/generative/diagram-answer-layout"

type DiagramNode = {
  id: string
  label: string
  /** A few words under the label. */
  detail?: string
  /** A sentence or two, shown when the node is picked. */
  note?: string
  /** "end" marks a start or a finish. */
  kind?: "step" | "decision" | "data" | "person" | "end"
  /** Where this step stands, for a diagram of something that is running. */
  status?: Status
}

type DiagramEdge = { from: string; to: string; label?: string }

/** Mirrors a diagram tool output. A flow, a tree and a loop all use the same shape. */
type DiagramData = {
  title: string
  source?: string
  /** What the diagram shows, in one sentence. */
  summary: string
  nodes: DiagramNode[]
  edges: DiagramEdge[]
}

type DiagramView = "diagram" | "list"

type DiagramAnswerProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & {
    data?: DiagramData
    /** Set while nodes and links still arrive. Links to nodes that are not here yet wait quietly. */
    streaming?: boolean
    /** Starts as a list by itself above 24 nodes. */
    defaultView?: DiagramView
    /** "auto" reads left to right when that fits, and top to bottom on a phone. */
    direction?: "auto" | Direction
    /** The node that starts picked. */
    defaultNodeId?: string
    /** Adds a button that asks the model to fix links that lead nowhere. */
    onRepair?: (broken: DiagramEdge[]) => void
    actions?: React.ReactNode
  }

type Link = { node: DiagramNode; label?: string }
type Graph = { nodes: DiagramNode[]; edges: DiagramEdge[]; broken: DiagramEdge[]; to: Map<string, Link[]>; from: Map<string, Link[]> }

const KIND: Record<NonNullable<DiagramNode["kind"]>, { icon?: LucideIcon; word?: string }> = {
  step: {},
  decision: { icon: SplitIcon, word: "Decision" },
  data: { icon: DatabaseIcon, word: "Data" },
  person: { icon: UserIcon, word: "Person" },
  end: {},
}

const LARGE = 24
// The faded strip at each side of a drawing that scrolls.
const EDGE = 20
const MOVE = { duration: 0.42, ease: [0.22, 1, 0.36, 1] } as const

function readGraph(data: DiagramData): Graph {
  const byId = new Map(data.nodes.map((node) => [node.id, node]))
  const edges = data.edges.filter((edge) => byId.has(edge.from) && byId.has(edge.to))
  const to = new Map<string, Link[]>()
  const from = new Map<string, Link[]>()
  for (const edge of edges) {
    to.set(edge.from, [...(to.get(edge.from) ?? []), { node: byId.get(edge.to)!, label: edge.label }])
    from.set(edge.to, [...(from.get(edge.to) ?? []), { node: byId.get(edge.from)!, label: edge.label }])
  }
  return { nodes: [...byId.values()], edges, broken: data.edges.filter((edge) => !edges.includes(edge)), to, from }
}

/** The same diagram as Mermaid text, for a wiki or a README. */
function toMermaid(data: DiagramData) {
  const { nodes, edges } = readGraph(data)
  const name = new Map(nodes.map((node, i) => [node.id, `n${i + 1}`]))
  const quote = (text: string) => `"${text.replaceAll('"', "#quot;").replaceAll("\n", " ")}"`
  const shape = (node: DiagramNode) => {
    const text = quote(node.label)
    return node.kind === "decision" ? `{${text}}` : node.kind === "data" ? `[(${text})]` : node.kind === "end" ? `([${text}])` : `[${text}]`
  }
  return [
    "flowchart TD",
    ...nodes.map((node) => `  ${name.get(node.id)}${shape(node)}`),
    ...edges.map((edge) => `  ${name.get(edge.from)} -->${edge.label ? `|${quote(edge.label)}|` : ""} ${name.get(edge.to)}`),
  ].join("\n")
}

const linkText = ({ node, label }: Link) => (label ? `${label}: ${node.label}` : node.label)

function NodeMark({ node, className }: { node: DiagramNode; className?: string }) {
  const Icon = KIND[node.kind ?? "step"].icon
  if (node.status) return <StatusIcon aria-hidden status={node.status} className={cn("size-3.5", className)} />
  return Icon ? <Icon aria-hidden className={cn("size-3.5 shrink-0 text-ink-3", className)} /> : null
}

type DrawingProps = { graph: Graph; label: string; direction: "auto" | Direction; picked?: string; onPick: (id: string) => void }

function Drawing({ graph, label, direction, picked, onPick }: DrawingProps) {
  const reduce = useReducedMotion()
  const root = React.useRef<HTMLDivElement>(null)
  const [room, setRoom] = React.useState(560)

  React.useLayoutEffect(() => {
    const measure = () => setRoom(root.current!.clientWidth)
    const observer = new ResizeObserver(measure)
    observer.observe(root.current!)
    measure()
    return () => observer.disconnect()
  }, [])

  const { layout, size, order } = React.useMemo(() => {
    const ranking = rankNodes(graph.nodes.map((node) => node.id), graph.edges)
    const labelled = graph.edges.some((edge) => edge.label)
    const lanes = loopRoom(graph.edges, ranking.back)
    const heightFor = (width: number) => {
      const long = graph.nodes.some((node) => node.label.length * 6.9 > width - 24 - (node.status || KIND[node.kind ?? "step"].icon ? 20 : 0))
      return 16 + (long ? 34 : 17) + (graph.nodes.some((node) => node.detail) ? 16 : 0)
    }
    const rightGap = labelled ? 76 : 36
    const rightWidth = Math.min(176, (room - (ranking.ranks.length - 1) * rightGap) / ranking.ranks.length)
    const right = direction === "right" || (direction === "auto" && room >= 440 && rightWidth >= 118)
    const widest = Math.max(...ranking.ranks.map((rank) => rank.length))
    const nodeGap = right ? 16 : 14
    const nodeWidth = right ? Math.max(118, rightWidth) : Math.min(176, Math.max(108, (room - lanes - (widest - 1) * nodeGap) / widest))
    const nodeHeight = heightFor(nodeWidth)
    return {
      size: { nodeWidth, nodeHeight },
      layout: layoutDiagram(ranking, graph.edges, { direction: right ? "right" : "down", nodeWidth, nodeHeight, nodeGap, rankGap: right ? rightGap : labelled ? 48 : 30 }),
      // Read out rank by rank, which is the order the eye takes.
      order: ranking.ranks.flat(),
    }
  }, [graph, room, direction])

  const byId = new Map(graph.nodes.map((node) => [node.id, node]))
  // Below this the labels get too small to read, so a wide diagram scrolls instead.
  const scale = Math.max(0.86, Math.min(1, room / layout.width))
  const near = picked ? new Set([picked, ...graph.edges.flatMap((edge) => (edge.from === picked ? [edge.to] : edge.to === picked ? [edge.from] : []))]) : undefined
  const reached = (id: string) => {
    const status = byId.get(id)?.status
    return status !== undefined && status !== "queued" && status !== "skipped"
  }
  const scrolls = layout.width * scale > room + 1

  // The first step is what everything hangs from, so a drawing that scrolls starts there.
  const first = layout.nodes.get(order[0])
  const start = scrolls && first ? (first.x + size.nodeWidth / 2) * scale + EDGE - room / 2 : 0
  React.useLayoutEffect(() => {
    root.current!.scrollLeft = start
  }, [start])

  return (
    <div
      ref={root}
      role={scrolls ? "region" : undefined}
      aria-label={scrolls ? `${label}, scrolls sideways` : undefined}
      tabIndex={scrolls ? 0 : undefined}
      className={cn("min-w-0 rounded-sm outline-none focus-visible:shadow-focus", scrolls && "overflow-x-auto overscroll-x-contain mask-[linear-gradient(to_right,transparent,#000_20px,#000_calc(100%-20px),transparent)] pb-1")}
    >
      <div className={cn("relative mx-auto box-content", scrolls && "px-5")} style={{ width: layout.width * scale, height: layout.height * scale }}>
        <div className={cn("absolute top-0 origin-top-left", scrolls ? "left-5" : "left-0")} style={{ width: layout.width, height: layout.height, scale }}>
          <svg aria-hidden className="absolute inset-0 size-full overflow-visible" fill="none">
            <AnimatePresence initial={false}>
              {graph.edges.map((edge, i) => {
                const { path, tip } = layout.edges[i]
                const on = near ? edge.from === picked || edge.to === picked : reached(edge.from) && reached(edge.to)
                const transition = reduce ? { duration: 0 } : MOVE
                return (
                  <motion.g
                    key={`${edge.from} ${edge.to} ${edge.label ?? ""}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: near && !on ? 0.22 : 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduce ? 0.16 : 0.26 }}
                    className={cn("transition-colors duration-[220ms]", on ? "text-foreground" : "text-ink-36")}
                  >
                    <motion.path initial={false} animate={{ d: path }} transition={transition} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
                    <motion.path initial={false} animate={{ d: tip }} transition={transition} fill="currentColor" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" />
                  </motion.g>
                )
              })}
            </AnimatePresence>
          </svg>
          {graph.edges.map((edge, i) => {
            if (!edge.label) return null
            const { x, y } = layout.edges[i].label
            return (
              <span
                key={`${edge.from} ${edge.to} ${edge.label}`}
                aria-hidden
                className={cn(
                  "absolute max-w-20 -translate-1/2 truncate rounded-full bg-card px-1.5 py-0.5 text-meta font-medium text-muted-foreground transition-[opacity,left,top] duration-[420ms] ease-out-soft motion-reduce:transition-none",
                  near && edge.from !== picked && edge.to !== picked && "opacity-[0.22]"
                )}
                style={{ left: x, top: y }}
              >
                {edge.label}
              </span>
            )
          })}
          <ol aria-label={label} className="contents">
            {order.map((id) => {
              const node = byId.get(id)!
              const { x, y } = layout.nodes.get(id)!
              const next = graph.to.get(id) ?? []
              const { word } = KIND[node.kind ?? "step"]
              return (
                <li
                  key={id}
                  className="absolute top-0 left-0 transition-transform duration-[420ms] ease-out-soft animate-in fade-in-0 motion-reduce:transition-none"
                  style={{ width: size.nodeWidth, height: size.nodeHeight, transform: `translate(${x}px, ${y}px)` }}
                >
                  <button
                    type="button"
                    data-node={id}
                    aria-pressed={picked === id}
                    onClick={() => onPick(id)}
                    className={cn(
                      "press flex size-full flex-col items-center justify-center rounded-sm px-3 text-center shadow-ring outline-none transition-[background-color,box-shadow,opacity,scale] duration-[160ms] hover:bg-wash focus-visible:shadow-focus motion-reduce:transition-none",
                      node.kind === "end" ? "rounded-full bg-wash" : node.kind === "decision" ? "bg-wash" : "bg-card",
                      node.status === "running" || node.status === "waiting" || node.status === "failed" ? "shadow-[0_0_0_1.5px_var(--foreground)]" : node.status === "queued" || node.status === "skipped" ? "text-muted-foreground" : undefined,
                      picked === id && "bg-wash-on shadow-[0_0_0_1.5px_var(--foreground)]",
                      near && !near.has(id) && "opacity-[0.22]"
                    )}
                  >
                    <span className="flex max-w-full min-w-0 items-center gap-1.5">
                      <NodeMark node={node} />
                      <span className="line-clamp-2 min-w-0 text-ui font-medium text-balance wrap-anywhere">{node.label}</span>
                    </span>
                    {node.detail && <span className="max-w-full truncate text-caption font-medium text-muted-foreground">{node.detail}</span>}
                    <span className="sr-only">
                      {[word, node.status && STATUS_LABELS[node.status], next.length > 0 ? `Leads to ${next.map(linkText).join(", ")}` : "Ends here"].filter(Boolean).join(". ")}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </div>
  )
}

function Links({ title, links, onPick }: { title: string; links: Link[]; onPick: (id: string) => void }) {
  if (links.length === 0) return null
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
      <span className="text-caption font-medium text-muted-foreground">{title}</span>
      {links.map((link, i) => (
        <Button key={`${link.node.id} ${i}`} type="button" variant="outline" size="xs" className="max-w-full" onClick={() => onPick(link.node.id)}>
          <span className="truncate">{linkText(link)}</span>
        </Button>
      ))}
    </div>
  )
}

function Outline({ graph, label }: { graph: Graph; label: string }) {
  const order = rankNodes(graph.nodes.map((node) => node.id), graph.edges).ranks.flat()
  const number = new Map(order.map((id, i) => [id, i + 1]))
  const byId = new Map(graph.nodes.map((node) => [node.id, node]))
  return (
    <ol aria-label={label} className="flex min-w-0 flex-col">
      {order.map((id) => {
        const node = byId.get(id)!
        const next = graph.to.get(id) ?? []
        return (
          <li key={id} className="flex min-w-0 gap-3 border-t border-border py-2 first:border-t-0 first:pt-0 last:pb-0">
            <span aria-hidden className="w-5 shrink-0 text-end text-ui font-medium text-muted-foreground tabular-nums">{number.get(id)}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="flex min-w-0 items-start gap-1.5 text-ui font-medium">
                <NodeMark node={node} className="mt-0.5" />
                <span className="min-w-0 wrap-anywhere">{node.label}</span>
                {node.status && <span className="shrink-0 text-caption/[17px] text-muted-foreground">{STATUS_LABELS[node.status]}</span>}
              </p>
              {(node.note ?? node.detail) && <p className="text-ui font-normal text-pretty text-ink-2">{node.note ?? node.detail}</p>}
              {next.length > 0 && (
                <ul aria-label="Leads to" className="flex flex-col text-caption font-medium text-muted-foreground">
                  {next.map((link, i) => (
                    <li key={i}>
                      {link.label ? `${link.label}, go to ` : "Then "}
                      <span className="tabular-nums">{number.get(link.node.id)}</span>, {link.node.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function DiagramSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-3.5 w-3/4 rounded-full" />
      <div className="flex flex-col items-center gap-6">
        <Skeleton className="h-10 w-36 rounded-sm" />
        <Skeleton className="h-10 w-36 rounded-sm" />
        <div className="flex w-full justify-center gap-4">
          <Skeleton className="h-10 w-36 rounded-sm" />
          <Skeleton className="h-10 w-36 rounded-sm" />
        </div>
      </div>
    </div>
  )
}

function DiagramAnswer({
  data,
  streaming = false,
  defaultView,
  direction = "auto",
  defaultNodeId,
  onRepair,
  actions,
  state = "ready",
  ...props
}: DiagramAnswerProps) {
  const root = React.useRef<HTMLElement>(null)
  const [chosen, setView] = React.useState(defaultView)
  const [picked, setPicked] = React.useState(defaultNodeId)
  const graph = React.useMemo(() => (data ? readGraph(data) : undefined), [data])

  const count = graph?.nodes.length ?? 0
  const large = count > LARGE
  const view = chosen ?? (large ? "list" : "diagram")
  const node = view === "diagram" ? graph?.nodes.find((other) => other.id === picked) : undefined
  const broken = streaming ? [] : (graph?.broken ?? [])

  const drop = () => {
    // The panel closes with the pressed button inside it, so the picked node takes the focus back.
    root.current?.querySelector<HTMLElement>("ol [aria-pressed=true]")?.focus()
    setPicked(undefined)
  }

  const follow = (id: string) => {
    setPicked(id)
    root.current?.querySelector<HTMLElement>(`[data-node="${CSS.escape(id)}"]`)?.focus({ preventScroll: true })
  }

  return (
    <AnswerCard
      ref={root}
      state={data || state === "error" ? state : "loading"}
      aria-busy={streaming || undefined}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !node) return
        event.stopPropagation()
        drop()
      }}
      {...props}
    >
      <AnswerCardHeader
        icon={<WorkflowIcon />}
        title={data?.title ?? "Diagram"}
        source={streaming ? `Drawing, ${count} ${count === 1 ? "step" : "steps"} so far` : (data?.source ?? `${count} steps`)}
        action={
          count > 0 && (
            <ToggleGroup size="sm" aria-label="View" value={[view]} onValueChange={(next: string[]) => next[0] && setView(next[0] as DiagramView)}>
              <ToggleGroupItem value="diagram" aria-label="Diagram" className="px-2"><WorkflowIcon aria-hidden /></ToggleGroupItem>
              <ToggleGroupItem value="list" aria-label="List of steps" className="px-2"><ListIcon aria-hidden /></ToggleGroupItem>
            </ToggleGroup>
          )
        }
      />
      <AnswerCardBody skeleton={<DiagramSkeleton />}>
        {data && graph && (
          <>
            <p className="text-label font-normal text-pretty">{data.summary}</p>
            {count === 0 ? null : view === "diagram" ? (
              <Drawing graph={graph} label={data.title} direction={direction} picked={node?.id} onPick={(id) => setPicked(id === picked ? undefined : id)} />
            ) : (
              <>
                {large && !chosen && <p className="text-ui font-normal text-ink-2">This one has {count} steps, so it opens as a list.</p>}
                <Outline graph={graph} label={data.title} />
              </>
            )}
            {node && (
              <div role="group" aria-label={node.label} className="flex min-w-0 flex-col gap-2 rounded-sm bg-wash-faint p-3 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
                <div className="flex min-w-0 items-start gap-2">
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <p className="flex items-start gap-1.5 text-ui font-medium">
                      <NodeMark node={node} className="mt-0.5" />
                      <span className="min-w-0 wrap-anywhere">{node.label}</span>
                      {node.status && <span className="shrink-0 text-caption/[17px] text-muted-foreground">{STATUS_LABELS[node.status]}</span>}
                    </p>
                    {(node.note ?? node.detail) && <p className="text-ui font-normal text-pretty text-ink-2">{node.note ?? node.detail}</p>}
                  </div>
                  <Button type="button" variant="ghost" size="icon-xs" aria-label="Close" className="-mt-1 -mr-1 text-ink-3 hover:text-foreground" onClick={drop}>
                    <XIcon aria-hidden />
                  </Button>
                </div>
                <Links title="From" links={graph.from.get(node.id) ?? []} onPick={follow} />
                <Links title="Leads to" links={graph.to.get(node.id) ?? []} onPick={follow} />
              </div>
            )}
            {broken.length > 0 && (
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-ui font-normal">
                <TriangleAlertIcon aria-hidden className="size-3.5 shrink-0 text-warn" />
                <p className="min-w-0 flex-1 basis-40">{broken.length === 1 ? "1 link leads" : `${broken.length} links lead`} to a step that is not in the diagram.</p>
                {onRepair && <Button type="button" variant="secondary" size="xs" onClick={() => onRepair(broken)}>Ask for a fix</Button>}
              </div>
            )}
          </>
        )}
        <span role="status" className="sr-only">{data && !streaming ? `Diagram ready, ${count} steps` : ""}</span>
      </AnswerCardBody>
      {(count > 0 || actions) && (
        <AnswerCardFooter>
          {data && !streaming && <CopyButton variant="secondary" value={() => toMermaid(data)}>Copy as Mermaid</CopyButton>}
          {actions}
        </AnswerCardFooter>
      )}
    </AnswerCard>
  )
}

export { DiagramAnswer, toMermaid }
export type { DiagramAnswerProps, DiagramData, DiagramNode, DiagramEdge, DiagramView }
