"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type DayCount = { /** ISO date, YYYY-MM-DD, read as UTC. */ date: string; count: number }
type HourCount = { /** 0 is Sunday, as in getUTCDay. */ day: number; hour: number; count: number }

type ActivityHeatmapProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  /** What one count is, singular and plural. */
  noun?: [string, string]
  /** Which palette hue the steps are mixed from. */
  hue?: 1 | 2 | 3 | 4 | 5
} & ({ mode?: "days"; data: DayCount[] } | { mode: "hours"; data: HourCount[] })

type Cell = { when: string; label: string; count: number } | null
type Matrix = { rows: string[]; cols: (string | null)[]; cells: Cell[][] }

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
const monthFormat = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" })
const number = new Intl.NumberFormat("en-US")
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
// Mix percentages of the hue into the slab for steps 1 to 4; step 0 is the empty track.
const STEPS = [0, 28, 52, 76, 100]
const TRACK = "color-mix(in srgb, var(--foreground) 8%, var(--card))"

function parse(date: string) {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

function byDay(data: DayCount[], noun: [string, string]): Matrix {
  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date))
  const first = sorted.length ? parse(sorted[0].date) : new Date(0)
  const offset = first.getUTCDay()
  // Place by date, not index, so gaps in sparse data stay on the right weekday.
  const slotOf = (date: Date) => offset + Math.round((date.getTime() - first.getTime()) / 86_400_000)
  const weeks = sorted.length ? Math.floor(slotOf(parse(sorted.at(-1)!.date)) / 7) + 1 : 0
  const cells: Cell[][] = Array.from({ length: 7 }, () => Array<Cell>(weeks).fill(null))
  const cols: (string | null)[] = Array(weeks).fill(null)
  let lastMonth = ""
  sorted.forEach((d) => {
    const date = parse(d.date)
    const slot = slotOf(date)
    const col = Math.floor(slot / 7)
    const when = dateFormat.format(date)
    cells[slot % 7][col] = { when, count: d.count, label: `${when}: ${number.format(d.count)} ${noun[d.count === 1 ? 0 : 1]}` }
    const month = monthFormat.format(date)
    if (month !== lastMonth && date.getUTCDate() <= 7) {
      cols[col] = month
      lastMonth = month
    }
  })
  return { rows: WEEKDAYS, cols, cells }
}

function byHour(data: HourCount[], noun: [string, string]): Matrix {
  const order = [1, 2, 3, 4, 5, 6, 0]
  const cells: Cell[][] = order.map(() => Array<Cell>(24).fill(null))
  for (const d of data) {
    const when = `${WEEKDAYS[d.day]} ${String(d.hour).padStart(2, "0")}:00 UTC`
    cells[order.indexOf(d.day)][d.hour] = { when, count: d.count, label: `${when}: ${number.format(d.count)} ${noun[d.count === 1 ? 0 : 1]}` }
  }
  const cols = Array.from({ length: 24 }, (_, h) => (h % 6 === 0 ? String(h).padStart(2, "0") : null))
  return { rows: order.map((d) => WEEKDAYS[d]), cols, cells }
}

function lastFilled(cells: Cell[][]) {
  for (let c = (cells[0]?.length ?? 0) - 1; c >= 0; c--) for (let r = cells.length - 1; r >= 0; r--) if (cells[r][c]) return { r, c }
  return { r: 0, c: 0 }
}

function ActivityHeatmap({ title = "Activity", noun = ["run", "runs"], hue = 1, mode = "days", data, ...props }: ActivityHeatmapProps) {
  const matrix = mode === "hours" ? byHour(data as HourCount[], noun) : byDay(data as DayCount[], noun)
  const { rows, cols, cells } = matrix
  const flat = cells.flat().filter((c): c is NonNullable<Cell> => c !== null)
  const max = Math.max(1, ...flat.map((c) => c.count))
  const total = flat.reduce((s, c) => s + c.count, 0)
  const busiest = flat.reduce<NonNullable<Cell> | null>((b, c) => (!b || c.count > b.count ? c : b), null)
  const idle = flat.filter((c) => c.count === 0).length
  const span = mode === "hours" ? "by hour and weekday" : `per day over ${cols.length} weeks`
  const summary = `${title}, ${number.format(total)} ${noun[1]} ${span}. Busiest ${busiest?.label ?? "none"}. ${idle} ${
    mode === "hours" ? "hours" : "days"
  } with none.`

  const lastCell = lastFilled(cells)
  const [focus, setFocus] = React.useState<{ r: number; c: number } | null>(null)
  const current = focus ?? lastCell
  const [tip, setTip] = React.useState<{ label: string; x: number; y: number; align: "start" | "center" | "end" } | null>(null)
  const refs = React.useRef(new Map<string, HTMLDivElement>())

  const show = (el: HTMLElement, cell: NonNullable<Cell>) => {
    const x = el.offsetLeft + el.offsetWidth / 2
    const width = (el.offsetParent as HTMLElement | null)?.offsetWidth ?? 0
    // Keep the label inside the card near either edge.
    const align = x < width * 0.25 ? "start" : x > width * 0.75 ? "end" : "center"
    setTip({ label: cell.label, x: align === "start" ? el.offsetLeft : align === "end" ? el.offsetLeft + el.offsetWidth : x, y: el.offsetTop, align })
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const moves: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
    let { r, c } = current
    if (event.key === "Home" || event.key === "End") {
      const cs = event.key === "Home" ? cols.map((_, i) => i) : cols.map((_, i) => cols.length - 1 - i)
      const found = cs.find((i) => cells[r][i])
      if (found === undefined) return
      c = found
    } else {
      const move = moves[event.key]
      if (!move) return
      // Step past empty padding cells so the arrow always lands somewhere real.
      do {
        r += move[0]
        c += move[1]
      } while (r >= 0 && r < rows.length && c >= 0 && c < cols.length && !cells[r][c])
      if (r < 0 || r >= rows.length || c < 0 || c >= cols.length) return
    }
    event.preventDefault()
    setFocus({ r, c })
    refs.current.get(`${r}-${c}`)?.focus()
  }

  const fill = (count: number) => {
    const step = count === 0 ? 0 : Math.min(4, Math.ceil((count / max) * 4))
    return step === 0 ? TRACK : `color-mix(in srgb, var(--chart-${hue}) ${STEPS[step]}%, var(--card))`
  }
  const cap = mode === "hours" ? "22px" : "16px"
  const template = { gridTemplateColumns: `auto repeat(${cols.length}, minmax(0, ${cap}))` }

  return (
    <DashboardPanel title={title} {...props}>
      <p className="text-caption text-muted-foreground">
        <span className="font-medium text-foreground tabular-nums">{number.format(total)}</span> {noun[1]}
        {busiest && busiest.count > 0 && <>, busiest {busiest.when}</>}
      </p>
      <div className="flex w-fit max-w-full flex-col gap-3">
        <div className="relative" onMouseLeave={() => setTip(null)}>
          <div role="grid" aria-label={summary} onKeyDown={onKeyDown} className="grid justify-start gap-[3px]" style={template}>
            <span aria-hidden />
            {cols.map((label, i) => (
              <span key={i} aria-hidden className="pb-1 text-meta whitespace-nowrap text-muted-foreground">
                {label}
              </span>
            ))}
            {rows.map((rowLabel, r) => (
              <div key={rowLabel} role="row" className="contents">
                <span role="rowheader" className={cn("self-center pr-2 text-meta/[0] text-muted-foreground", mode === "days" && r % 2 === 0 && "text-transparent")}>
                  {rowLabel}
                </span>
                {cols.map((_, c) => {
                  const cell = cells[r][c]
                  if (!cell) return <span key={c} role="gridcell" aria-hidden className="aspect-square" />
                  const active = current.r === r && current.c === c
                  return (
                    <div
                      key={c}
                      ref={(el) => {
                        if (el) refs.current.set(`${r}-${c}`, el)
                        else refs.current.delete(`${r}-${c}`)
                      }}
                      role="gridcell"
                      tabIndex={active ? 0 : -1}
                      aria-label={cell.label}
                      onMouseEnter={(e) => show(e.currentTarget, cell)}
                      onFocus={(e) => {
                        setFocus({ r, c })
                        show(e.currentTarget, cell)
                      }}
                      onBlur={() => setTip(null)}
                      className="aspect-square rounded-dot outline-none transition-shadow duration-[160ms] hover:shadow-[0_0_0_1.5px_var(--foreground)] focus-visible:shadow-focus motion-reduce:transition-none"
                      style={{ background: fill(cell.count) }}
                    />
                  )
                })}
              </div>
            ))}
          </div>
          {tip && (
            <div
              role="presentation"
              className={cn(
                "pointer-events-none absolute z-10 -translate-y-full rounded-xs bg-popover px-2 py-1 text-caption whitespace-nowrap text-popover-foreground shadow-float",
                tip.align === "center" && "-translate-x-1/2",
                tip.align === "end" && "-translate-x-full"
              )}
              style={{ left: tip.x, top: tip.y - 6 }}
            >
              {tip.label}
            </div>
          )}
        </div>
        <div aria-hidden className="flex items-center justify-end gap-1 text-meta text-muted-foreground">
          <span className="mr-1">Less</span>
          {STEPS.map((_, i) => (
            <span
              key={i}
              className="size-2.5 rounded-dot"
              style={{ background: i === 0 ? TRACK : `color-mix(in srgb, var(--chart-${hue}) ${STEPS[i]}%, var(--card))` }}
            />
          ))}
          <span className="ml-1">More</span>
        </div>
      </div>
    </DashboardPanel>
  )
}

export { ActivityHeatmap }
export type { ActivityHeatmapProps, DayCount, HourCount }
