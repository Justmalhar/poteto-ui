"use client"

import * as React from "react"
import { BotIcon, ChevronRightIcon, SparklesIcon, TimerIcon, WrenchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace"
import { formatDuration } from "@/components/ai/tool-call"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { TraceSpanDetail } from "@/components/dashboard/trace-waterfall-detail"

type TraceSpanKind = "llm" | "tool" | "agent"

type TraceSpan = {
  id: string
  name: string
  kind: TraceSpanKind
  /** Seconds from the start of the run. */
  start: number
  /** Seconds. */
  duration: number
  cost?: number
  tokens?: number
  input?: string
  output?: string
  error?: string
  children?: TraceSpan[]
}

type Row = { span: TraceSpan; depth: number; parent: string | null; size: number; pos: number }

const KIND_ICON: Record<TraceSpanKind, React.ComponentType<{ className?: string }>> = { llm: SparklesIcon, tool: WrenchIcon, agent: BotIcon }
const KIND_BAR: Record<TraceSpanKind, string> = { llm: "bg-chart-1", tool: "bg-chart-3", agent: "bg-chart-2" }
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })
const AREAS = "grid-cols-[minmax(0,1fr)_auto] [grid-template-areas:'name_meta'_'bar_bar'] @xl/trace:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_4.5rem] @xl/trace:[grid-template-areas:'name_bar_meta']"

function flatten(span: TraceSpan, collapsed: Set<string>, depth = 0, parent: string | null = null, size = 1, pos = 1, out: Row[] = []) {
  out.push({ span, depth, parent, size, pos })
  if (!collapsed.has(span.id)) span.children?.forEach((c, i, all) => flatten(c, collapsed, depth + 1, span.id, all.length, i + 1, out))
  return out
}

function walk(span: TraceSpan, visit: (s: TraceSpan) => void) {
  visit(span)
  span.children?.forEach((c) => walk(c, visit))
}

type TraceWaterfallProps = Omit<DashboardPanelProps, "title" | "onSelect"> & {
  root: TraceSpan
  title?: React.ReactNode
  /** Span shown in the detail panel first. Defaults to the slowest step. */
  defaultSelected?: string
  /** Spans folded on first render. */
  defaultCollapsed?: string[]
  onSelect?: (span: TraceSpan) => void
}

function TraceWaterfall({ root, title = "Trace", defaultSelected, defaultCollapsed = [], onSelect, ...props }: TraceWaterfallProps) {
  const all: TraceSpan[] = []
  walk(root, (s) => all.push(s))
  const total = Math.max(...all.map((s) => s.start + s.duration)) || 1
  const slowest = all.filter((s) => !s.children?.length).reduce((a, b) => (b.duration > a.duration ? b : a))

  const [collapsed, setCollapsed] = React.useState(() => new Set(defaultCollapsed))
  const [selected, setSelected] = React.useState(defaultSelected ?? slowest.id)
  const [focused, setFocused] = React.useState(root.id)
  const rowEls = React.useRef(new Map<string, HTMLDivElement>())

  const rows = flatten(root, collapsed)
  const current = all.find((s) => s.id === selected) ?? root
  const tabStop = rows.some((r) => r.span.id === focused) ? focused : root.id
  const ticks = [0, 0.25, 0.5, 0.75, 1]

  const toggle = (id: string, open?: boolean) =>
    setCollapsed((prev) => {
      const next = new Set(prev)
      if (open ?? next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  const select = (span: TraceSpan) => {
    setSelected(span.id)
    onSelect?.(span)
  }
  const focusRow = (id: string | null | undefined) => {
    if (!id) return
    setFocused(id)
    rowEls.current.get(id)?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = rows.findIndex((r) => r.span.id === focused)
    const row = rows[i]
    if (!row) return
    const open = row.span.children?.length && !collapsed.has(row.span.id)
    const keys: Record<string, () => void> = {
      ArrowDown: () => focusRow(rows[i + 1]?.span.id),
      ArrowUp: () => focusRow(rows[i - 1]?.span.id),
      Home: () => focusRow(rows[0].span.id),
      End: () => focusRow(rows.at(-1)?.span.id),
      ArrowRight: () => (open ? focusRow(rows[i + 1]?.span.id) : row.span.children?.length && toggle(row.span.id, true)),
      ArrowLeft: () => (open ? toggle(row.span.id, false) : focusRow(row.parent)),
      Enter: () => select(row.span),
      " ": () => select(row.span),
    }
    if (!keys[e.key]) return
    e.preventDefault()
    keys[e.key]()
  }

  return (
    <DashboardPanel
      title={title}
      description={`${all.length} spans, ${formatDuration(total)}${root.cost === undefined ? "" : `, ${usd.format(root.cost)}`}`}
      {...props}
    >
      <div className="grid items-start gap-4 @3xl/panel:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="@container/trace flex min-w-0 flex-col gap-1">
          <div aria-hidden className={cn("grid gap-x-3 px-2", AREAS)}>
            <div className="relative h-4 [grid-area:bar]">
              {ticks.map((t) => (
                <span
                  key={t}
                  className="absolute top-0 -translate-x-1/2 text-meta whitespace-nowrap text-muted-foreground tabular-nums first:translate-x-0 last:-translate-x-full"
                  style={{ left: `${t * 100}%` }}
                >
                  {formatDuration(t * total)}
                </span>
              ))}
            </div>
          </div>
          <div role="tree" aria-label="Spans" onKeyDown={onKeyDown} className="flex flex-col">
            {rows.map(({ span, depth, size, pos }) => {
              const Icon = KIND_ICON[span.kind]
              const hasChildren = Boolean(span.children?.length)
              const open = hasChildren && !collapsed.has(span.id)
              const isSlowest = span.id === slowest.id
              return (
                <div
                  key={span.id}
                  ref={(el) => {
                    if (el) rowEls.current.set(span.id, el)
                    else rowEls.current.delete(span.id)
                  }}
                  role="treeitem"
                  aria-level={depth + 1}
                  aria-setsize={size}
                  aria-posinset={pos}
                  aria-expanded={hasChildren ? open : undefined}
                  aria-selected={span.id === selected}
                  tabIndex={span.id === tabStop ? 0 : -1}
                  onFocus={() => setFocused(span.id)}
                  onClick={() => select(span)}
                  className={cn(
                    "grid cursor-pointer items-center gap-x-3 gap-y-1 rounded-xs px-2 py-1.5 outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus aria-selected:bg-wash-on aria-selected:[--muted-foreground:var(--pt-ink-3)]",
                    AREAS
                  )}
                >
                  <div className="flex min-w-0 items-center gap-1 [grid-area:name]" style={{ paddingLeft: depth * 14 }}>
                    {hasChildren ? (
                      <span
                        aria-hidden
                        onClick={(e) => {
                          e.stopPropagation()
                          toggle(span.id)
                        }}
                        className="flex size-4 shrink-0 items-center justify-center rounded-dot text-ink-3 hover:text-foreground"
                      >
                        <ChevronRightIcon className={cn("size-3.5 transition-transform duration-[260ms] ease-out-soft motion-reduce:transition-none", open && "rotate-90")} />
                      </span>
                    ) : (
                      <span aria-hidden className="size-4 shrink-0" />
                    )}
                    <TraceLine status={span.error ? "error" : undefined} className="min-w-0">
                      <TraceIcon>
                        <Icon />
                      </TraceIcon>
                      <TraceTitle className={cn(!span.error && "text-foreground", span.kind === "tool" && "font-mono text-caption")}>{span.name}</TraceTitle>
                    </TraceLine>
                    {isSlowest && (
                      <span className="ml-1 flex shrink-0 items-center gap-0.5 text-meta text-ember">
                        <TimerIcon aria-hidden className="size-3" />
                        Slowest
                      </span>
                    )}
                  </div>
                  <div aria-hidden className="relative h-2 rounded-full bg-track [grid-area:bar] in-aria-selected:bg-card">
                    <div
                      className={cn("absolute inset-y-0 rounded-full", span.error ? "bg-destructive" : KIND_BAR[span.kind], isSlowest && "shadow-[0_0_0_2px_var(--card),0_0_0_3px_var(--pt-ember)]")}
                      style={{ left: `${(span.start / total) * 100}%`, width: `max(4px, ${(span.duration / total) * 100}%)` }}
                    />
                  </div>
                  <div className="flex min-h-7.5 flex-col items-end justify-center text-right [grid-area:meta]">
                    <span className="text-caption tabular-nums">{formatDuration(span.duration)}</span>
                    {span.cost !== undefined && <span className="text-meta text-muted-foreground tabular-nums">{usd.format(span.cost)}</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <aside aria-label="Span details" className="min-w-0 rounded-md p-4 shadow-ring">
          <TraceSpanDetail span={current} />
        </aside>
      </div>
    </DashboardPanel>
  )
}

export { TraceWaterfall }
export type { TraceSpan, TraceSpanKind, TraceWaterfallProps }
