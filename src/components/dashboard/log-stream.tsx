"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { PauseIcon, PlayIcon, SearchXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type LogStatus = 200 | 429 | 500
type LogLevel = "info" | "warn" | "error"

type LogEntry = {
  id: string
  /** Clock time as a fixed string, such as "14:02:11.384". */
  time: string
  /** Minute bucket the request falls in, for charts that group by time. */
  bucket: number
  status: LogStatus
  level: LogLevel
  method: string
  route: string
  model: string
  /** Milliseconds. */
  latency: number
  tokens: number
  /** US dollars. */
  cost: number
  message?: string
}

const STATUS_VARIANT: Record<LogStatus, "ok" | "warn" | "destructive"> = { 200: "ok", 429: "warn", 500: "destructive" }
const num = new Intl.NumberFormat("en-US")
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 4, maximumFractionDigits: 4 })
const secs = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const formatLatency = (ms: number) => (ms < 1000 ? `${num.format(ms)}ms` : `${secs.format(ms / 1000)}s`)
const formatCost = (cost: number) => (cost === 0 ? "$0" : usd.format(cost))

// One grid, two shapes: two lines in a chat column, one row per request once there is room for every column.
const ROW =
  "grid w-full items-center gap-x-3 gap-y-0.5 px-3 py-2 text-left grid-cols-[auto_minmax(0,1fr)_auto] [grid-template-areas:'status_route_time'_'meta_meta_meta'] @xl/log:h-9 @xl/log:py-0 @xl/log:grid-cols-[6.5rem_3rem_3.75rem_minmax(0,1fr)_3.75rem_4rem_4.5rem] @xl/log:[grid-template-areas:'time_status_model_route_latency_tokens_cost']"

function LogStatusBadge({ status }: { status: LogStatus }) {
  return (
    <Badge variant={STATUS_VARIANT[status]} className="font-mono tabular-nums">
      {status}
    </Badge>
  )
}

function LogRow<T extends LogEntry>({ entry, selected, onSelect }: { entry: T; selected: boolean; onSelect?: (entry: T) => void }) {
  const cells = (
    <>
      <span className="font-mono text-caption text-muted-foreground tabular-nums [grid-area:time]">{entry.time}</span>
      <span className="flex [grid-area:status]">
        <LogStatusBadge status={entry.status} />
      </span>
      <span className="flex min-w-0 items-baseline gap-1.5 font-mono text-caption [grid-area:route]">
        <span className="shrink-0 text-muted-foreground">{entry.method}</span>
        <span className="truncate">{entry.route}</span>
      </span>
      <span className="flex min-w-0 gap-3 text-caption text-muted-foreground tabular-nums [grid-area:meta] @xl/log:contents">
        <span className="truncate font-mono text-foreground @xl/log:[grid-area:model]">{entry.model}</span>
        <span className={cn("@xl/log:text-right @xl/log:[grid-area:latency]", entry.level !== "info" && entry.latency >= 1000 && "text-foreground")}>
          {formatLatency(entry.latency)}
        </span>
        <span className="@xl/log:text-right @xl/log:[grid-area:tokens]">
          {num.format(entry.tokens)}
          <span className="@xl/log:hidden"> tokens</span>
        </span>
        <span className="@xl/log:text-right @xl/log:[grid-area:cost]">{formatCost(entry.cost)}</span>
      </span>
    </>
  )
  const tone = cn(
    "rounded-xs outline-none transition-colors duration-[160ms] motion-reduce:transition-none",
    entry.level === "error" && "bg-[color-mix(in_srgb,var(--destructive)_7%,var(--card))]",
    selected && "bg-wash-on [--muted-foreground:var(--pt-ink-3)]",
  )
  if (!onSelect) return <div className={cn(ROW, tone)}>{cells}</div>
  return (
    <button
      type="button"
      data-log-row
      aria-current={selected || undefined}
      aria-label={`${entry.method} ${entry.route}, status ${entry.status}, ${entry.model}, ${formatLatency(entry.latency)}, at ${entry.time}`}
      onClick={() => onSelect(entry)}
      className={cn(ROW, tone, "cursor-pointer focus-visible:shadow-[inset_0_0_0_2px_var(--ring)]", !selected && "hover:bg-wash")}
    >
      {cells}
    </button>
  )
}

type LogStreamProps<T extends LogEntry> = Omit<DashboardPanelProps, "title" | "children" | "onSelect"> & {
  /** Requests newest first. */
  entries: T[]
  title?: React.ReactNode
  /** Whether new rows are flowing. Leave it out and the stream keeps its own state. */
  live?: boolean
  defaultLive?: boolean
  onLiveChange?: (live: boolean) => void
  /** Makes each row a button. */
  onSelect?: (entry: T) => void
  selectedId?: string | null
  /** Rows drawn at most; older rows stay in `entries` but leave the list. */
  limit?: number
  /** Height of the scrolling list. */
  height?: number | string
  /** Shown when `entries` is empty. */
  empty?: React.ReactNode
}

const ROW_IN = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

function LogStream<T extends LogEntry>({
  entries,
  title = "Live tail",
  description,
  live: liveProp,
  defaultLive = true,
  onLiveChange,
  onSelect,
  selectedId = null,
  limit = 100,
  height = 420,
  empty,
  action,
  className,
  ...props
}: LogStreamProps<T>) {
  const reduce = useReducedMotion()
  const [liveState, setLiveState] = React.useState(defaultLive)
  const live = liveProp ?? liveState
  // While the pointer or focus is inside, the list holds still and counts what arrived meanwhile.
  const [held, setHeld] = React.useState<T[] | null>(null)
  const holding = live && held !== null
  const shown = (holding ? held : entries).slice(0, limit)
  const fresh = holding ? (held.length ? Math.max(0, entries.indexOf(held[0])) : entries.length) : 0

  const setLive = (next: boolean) => {
    if (liveProp === undefined) setLiveState(next)
    onLiveChange?.(next)
    setHeld(null)
  }
  const hold = () => live && setHeld((h) => h ?? entries)
  const release = () => setHeld(null)

  const onKeyDown = (e: React.KeyboardEvent<HTMLOListElement>) => {
    const keys = ["ArrowDown", "ArrowUp", "Home", "End"]
    if (!keys.includes(e.key)) return
    const rows = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-log-row]"))
    if (!rows.length) return
    e.preventDefault()
    const at = rows.indexOf(document.activeElement as HTMLElement)
    const next = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : e.key === "ArrowDown" ? Math.min(rows.length - 1, at + 1) : Math.max(0, at - 1)
    rows[next].focus()
  }

  return (
    <DashboardPanel
      title={title}
      description={description ?? (entries.length > limit ? `Latest ${num.format(limit)} of ${num.format(entries.length)} requests` : `${num.format(entries.length)} request${entries.length === 1 ? "" : "s"}`)}
      action={
        <>
          {action}
          <span className="hidden items-center gap-1.5 text-caption text-muted-foreground @sm/panel:flex" aria-live="polite">
            <span aria-hidden className={cn("size-1.5 rounded-full", live ? "bg-ok" : "bg-ink-36", live && !holding && "animate-blink motion-reduce:animate-none")} />
            {!live ? "Paused" : holding ? "Holding" : "Live"}
          </span>
          <Button variant="secondary" size="sm" onClick={() => setLive(!live)} aria-label={live ? "Pause the live tail" : "Resume the live tail"}>
            {live ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
            {live ? "Pause" : "Resume"}
          </Button>
        </>
      }
      className={className}
      {...props}
    >
      <div
        className="@container/log relative -mx-3 min-h-0 overflow-y-auto overscroll-contain rounded-sm"
        style={{ height }}
        onPointerEnter={hold}
        onPointerLeave={release}
        onFocus={hold}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && release()}
      >
        <div aria-hidden className={cn(ROW, "sticky top-0 z-10 hidden bg-card text-caption text-muted-foreground shadow-[inset_0_-1px_0_var(--border)] @xl/log:grid @xl/log:h-8")}>
          <span className="[grid-area:time]">Time</span>
          <span className="[grid-area:status]">Status</span>
          <span className="[grid-area:model]">Model</span>
          <span className="[grid-area:route]">Route</span>
          <span className="text-right [grid-area:latency]">Latency</span>
          <span className="text-right [grid-area:tokens]">Tokens</span>
          <span className="text-right [grid-area:cost]">Cost</span>
        </div>
        <AnimatePresence>
          {holding && fresh > 0 && (
            <motion.div
              initial={{ opacity: 0, y: reduce ? 0 : -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.16 } }}
              transition={reduce ? { duration: 0.16 } : ROW_IN}
              className="pointer-events-none sticky top-2 z-20 mx-auto -mb-7 flex h-7 w-fit items-center gap-1.5 rounded-full px-3 text-caption shadow-float glass @xl/log:top-10"
            >
              <PauseIcon aria-hidden className="size-3 text-ink-3" />
              <span className="tabular-nums">{num.format(fresh)} new</span>
              <span className="text-muted-foreground">while you look</span>
            </motion.div>
          )}
        </AnimatePresence>
        {shown.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
            {empty ?? (
              <>
                <SearchXIcon aria-hidden className="size-5 text-ink-3" />
                <p className="text-ui font-medium">No requests match</p>
                <p className="text-caption text-muted-foreground">Loosen a filter or wait for new traffic.</p>
              </>
            )}
          </div>
        ) : (
          <ol aria-label="Requests, newest first" onKeyDown={onKeyDown} className="flex flex-col gap-px py-1">
            <AnimatePresence initial={false}>
              {shown.map((entry) => (
                <motion.li
                  key={entry.id}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={reduce ? { duration: 0.16 } : ROW_IN}
                  className="overflow-hidden"
                >
                  <LogRow entry={entry} selected={entry.id === selectedId} onSelect={onSelect} />
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        )}
      </div>
    </DashboardPanel>
  )
}

/**
 * Appends `next(n)` to the front of the list every `interval` while `live` is on.
 * `n` continues from the length of `initial`, so a seeded sequence carries on where it left off.
 */
function useLiveTail<T>(initial: T[], next: (n: number) => T, { live, interval = 1600, max = 1000 }: { live: boolean; interval?: number; max?: number }) {
  const [entries, setEntries] = React.useState(initial)
  const count = React.useRef(initial.length)
  React.useEffect(() => {
    if (!live) return
    const id = setInterval(() => {
      const item = next(count.current)
      count.current += 1
      setEntries((prev) => [item, ...prev].slice(0, max))
    }, interval)
    return () => clearInterval(id)
  }, [live, interval, max, next])
  return entries
}

export { LogStream, LogStatusBadge, formatCost, formatLatency, useLiveTail }
export type { LogEntry, LogLevel, LogStatus, LogStreamProps }
