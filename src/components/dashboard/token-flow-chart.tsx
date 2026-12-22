"use client"

import * as React from "react"
import { Sankey, type SankeyLinkProps, type SankeyNodeProps } from "recharts"
import { cn } from "@/lib/utils"
import { ChartContainer } from "@/components/ui/chart"
import { amount, linksOf, type FlowMeasure, type FlowNode, type FlowPick, type TokenFlowRecord } from "@/components/dashboard/token-flow-model"

const NODE = 8
const GAP = 22

type FlowChartProps = {
  records: TokenFlowRecord[]
  measure: FlowMeasure
  nodes: FlowNode[]
  active: FlowPick | null
  pinned: FlowPick | null
  summary: string
  useful: string
  format: (value: number) => string
  onHover: (pick: FlowPick | null) => void
  onPin: (pick: FlowPick) => void
}

const MAX_NAME = 22
const clip = (name: string) => (name.length > MAX_NAME ? `${name.slice(0, MAX_NAME - 1).trimEnd()}\u2026` : name)

const samePick = (a: FlowPick | null, b: FlowPick) => !!a && a.source === b.source && a.model === b.model && a.outcome === b.outcome

function FlowChart({ records, measure, nodes, active, pinned, summary, useful, format, onHover, onPin }: FlowChartProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const [stop, setStop] = React.useState(0)
  const data = React.useMemo(() => ({ nodes: nodes.map((n) => ({ ...n })), links: linksOf(records, measure, nodes) }), [records, measure, nodes])
  const tallest = Math.max(...["source", "model", "outcome"].map((c) => nodes.filter((n) => n.column === c).length))

  // Room for the longest name and its value on one line, which is how short nodes are labeled.
  const room = (column: string) => 16 + Math.max(...nodes.filter((n) => n.column === column).map((n) => clip(n.name).length * 6.6 + format(n.total).length * 6.6 + 6))
  const left = room("source")
  const right = room("outcome")

  const move = (event: React.KeyboardEvent, index: number) => {
    const node = nodes[index]
    const siblings = nodes.map((n, i) => ({ ...n, i })).filter((n) => n.column === node.column)
    const place = siblings.findIndex((n) => n.i === index)
    const columns = ["source", "model", "outcome"]
    let to: number | undefined
    if (event.key === "ArrowDown") to = siblings[place + 1]?.i
    else if (event.key === "ArrowUp") to = siblings[place - 1]?.i
    else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      const column = columns[columns.indexOf(node.column) + (event.key === "ArrowRight" ? 1 : -1)]
      to = nodes.findIndex((n) => n.column === column)
    } else if (event.key === "Enter" || event.key === " ") onPin({ [node.column]: node.name })
    else return
    event.preventDefault()
    if (to === undefined || to < 0) return
    root.current?.querySelector<SVGGElement>(`[data-node="${to}"]`)?.focus()
  }

  // Each ribbon is two strands, useful over wasted, so waste can be followed back to its source.
  const link = (props: SankeyLinkProps) => {
    const { sourceX, targetX, sourceY, targetY, sourceControlX, targetControlX, linkWidth } = props
    const pick = (props.payload as unknown as { pick: FlowPick }).pick
    const all = amount(records, measure, pick)
    const scale = linkWidth / all.total
    const conflict = active && Object.entries(active).some(([k, v]) => pick[k as keyof FlowPick] !== undefined && pick[k as keyof FlowPick] !== v)
    const lit = !active ? all : conflict ? { total: 0, wasted: 0 } : amount(records, measure, { ...pick, ...active })
    const strand = (offset: number, value: number) => {
      const w = value * scale
      const dy = offset * scale + w / 2 - linkWidth / 2
      return {
        d: `M${sourceX},${sourceY + dy}C${sourceControlX},${sourceY + dy} ${targetControlX},${targetY + dy} ${targetX},${targetY + dy}`,
        // Hair-thin strands stay visible, a little wider than their true size.
        strokeWidth: value > 0 ? Math.max(1.25, w) : 0,
      }
    }
    const good = all.total - all.wasted
    return (
      <g fill="none" onClick={() => onPin(pick)} onPointerEnter={() => onHover(pick)} className="cursor-pointer">
        <path {...strand(0, all.total)} stroke="transparent" strokeWidth={Math.max(10, linkWidth)} />
        <g className="transition-opacity duration-[220ms] motion-reduce:transition-none" opacity={active ? 0.22 : 1}>
          <path {...strand(0, good)} stroke={useful} strokeOpacity={0.26} />
          <path {...strand(good, all.wasted)} stroke="var(--destructive)" strokeOpacity={0.6} />
        </g>
        <g className="transition-opacity duration-[220ms] motion-reduce:transition-none" opacity={active ? 1 : 0}>
          <path {...strand(0, lit.total - lit.wasted)} stroke={useful} strokeOpacity={0.5} />
          <path {...strand(good, lit.wasted)} stroke="var(--destructive)" strokeOpacity={0.85} />
        </g>
      </g>
    )
  }

  const node = ({ x, y, width, height, index }: SankeyNodeProps) => {
    const n = nodes[index]
    if (!n) return null
    const pick = { [n.column]: n.name }
    const lit = active ? amount(records, measure, { ...pick, ...active, ...(active[n.column] && active[n.column] !== n.name ? { source: "\0" } : {}) }) : n
    const dim = active !== null && lit.total === 0
    const h = Math.max(2, height)
    const goodHeight = h * (1 - n.wasted / n.total)
    const split = n.wasted > 0 && n.wasted < n.total
    const before = n.column === "source"
    const tx = before ? x - 8 : x + width + 8
    const mid = y + h / 2
    const two = h >= 30
    const id = `flow-node-${index}`
    return (
      <g
        data-node={index}
        role="button"
        tabIndex={index === stop ? 0 : -1}
        aria-pressed={samePick(pinned, pick)}
        aria-label={`${n.name}, ${n.column}, ${format(n.total)}${n.wasted ? `, ${format(n.wasted)} wasted` : ""}`}
        onPointerEnter={() => onHover(pick)}
        onClick={() => {
          setStop(index)
          onPin(pick)
        }}
        onFocus={(event) => {
          setStop(index)
          if (event.currentTarget.matches(":focus-visible")) onHover(pick)
        }}
        onBlur={() => onHover(null)}
        onKeyDown={(event) => move(event, index)}
        className={cn("group/node cursor-pointer outline-none transition-opacity duration-[220ms] motion-reduce:transition-none", dim && "opacity-35")}
      >
        <rect x={before ? 0 : x - 4} y={mid - Math.max(GAP, h) / 2} width={before ? x + width + 4 : 130} height={Math.max(GAP, h)} fill="transparent" />
        <rect x={x - 4} y={y - 4} width={width + 8} height={h + 8} rx={6} fill="none" stroke="var(--ring)" strokeWidth={2} className="opacity-0 group-focus-visible/node:opacity-100" />
        <clipPath id={id}>
          <rect x={x} y={y} width={width} height={h} rx={Math.min(3, h / 2)} />
        </clipPath>
        <g clipPath={`url(#${id})`}>
          <rect x={x} y={y} width={width} height={Math.max(0, split ? goodHeight - 1 : goodHeight)} fill={useful} />
          <rect x={x} y={split ? y + goodHeight + 1 : y + goodHeight} width={width} height={Math.max(0, h - goodHeight - (split ? 1 : 0))} fill="var(--destructive)" />
        </g>
        {/* The slab-colored stroke keeps a label legible where it lies on a ribbon. */}
        <text
          x={tx}
          y={mid}
          textAnchor={before ? "end" : "start"}
          stroke="var(--card)"
          strokeWidth={4}
          strokeOpacity={0.85}
          strokeLinejoin="round"
          paintOrder="stroke"
          className="fill-foreground text-caption font-medium"
        >
          <tspan x={tx} dy={two ? "-0.25em" : "0.35em"}>
            {clip(n.name)}
          </tspan>
          <tspan x={two ? tx : undefined} dx={two ? undefined : 6} dy={two ? "1.3em" : undefined} className={cn("font-normal tabular-nums", n.column === "model" ? "fill-foreground" : "fill-muted-foreground")}>
            {lit.total > 0 && format(lit.total)}
          </tspan>
        </text>
      </g>
    )
  }

  return (
    <div ref={root} onPointerLeave={() => onHover(null)}>
      <ChartContainer config={{}} aria-label={summary} initialDimension={{ width: 680, height: 340 }} className="aspect-auto w-full" style={{ height: Math.max(320, tallest * 58) }}>
        <Sankey data={data} node={node} link={link} sort={false} nodeWidth={NODE} nodePadding={GAP} linkCurvature={0.5} margin={{ left, right, top: 6, bottom: 10 }} />
      </ChartContainer>
    </div>
  )
}

export { FlowChart, samePick }
