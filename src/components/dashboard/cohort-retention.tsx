"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type Cohort = {
  /** When the group started, such as "Oct 5". */
  label: string
  /** People in the group. */
  size: number
  /** People who came back in each period after the first, oldest first. */
  returned: number[]
  /** The last period in `returned` has not ended, so its number will still grow. */
  open?: boolean
}

type CohortRetentionProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  cohorts: Cohort[]
  /** Name of one period, singular. */
  period?: string
  /** Groups smaller than this are dimmed and left out of the average. */
  minSize?: number
  defaultUnit?: "percent" | "count"
}

type Spot = { row: number; col: number }

const number = new Intl.NumberFormat("en-US")
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })

/** Weighted by group size, from finished periods of groups big enough to trust. */
function averageAt(cohorts: Cohort[], col: number, minSize: number) {
  const counted = cohorts.filter((c) => c.size >= minSize && c.returned[col] !== undefined && !(c.open && col === c.returned.length - 1))
  const size = counted.reduce((sum, c) => sum + c.size, 0)
  return size ? counted.reduce((sum, c) => sum + c.returned[col], 0) / size : null
}

// 70% is the strongest mix at which the ink on top still passes AA in both themes.
const shade = (value: number, max: number) => `color-mix(in srgb, var(--chart-1) ${Math.round(6 + 64 * Math.min(1, value / max))}%, var(--card))`
const HATCH = "repeating-linear-gradient(135deg, color-mix(in srgb, var(--card) 55%, transparent) 0 3px, transparent 3px 6px)"

function CohortRetention({ title = "Retention", cohorts, period = "week", minSize = 50, defaultUnit = "percent", ...props }: CohortRetentionProps) {
  const [unit, setUnit] = React.useState(defaultUnit)
  const [spot, setSpot] = React.useState<Spot | null>(null)
  const [stop, setStop] = React.useState<Spot>({ row: 0, col: 0 })
  const table = React.useRef<HTMLTableElement>(null)
  const columns = Math.max(0, ...cohorts.map((c) => c.returned.length))
  const averages = Array.from({ length: columns }, (_, i) => averageAt(cohorts, i, minSize))
  const max = Math.max(0.01, ...cohorts.filter((c) => c.size >= minSize).flatMap((c) => c.returned.map((n) => n / c.size)))
  const anyOpen = cohorts.some((c) => c.open)
  const anySmall = cohorts.some((c) => c.size < minSize)
  const lastFull = averages.findLastIndex((v) => v !== null)
  const Period = period[0].toUpperCase() + period.slice(1)
  const tab = cohorts[stop.row]?.returned[stop.col] === undefined ? { row: 0, col: 0 } : stop

  const describe = ({ row, col }: Spot) => {
    const c = cohorts[row]
    const rate = c.returned[col] / c.size
    const average = averages[col]
    const open = c.open && col === c.returned.length - 1
    const against =
      open ? `This ${period} has not ended, so it is not compared.`
      : c.size < minSize ? "Too small a group to compare."
      : average === null ? ""
      : `${Math.abs(Math.round((rate - average) * 100)) || "No"} points ${Math.round((rate - average) * 100) === 0 ? "from" : rate > average ? "above" : "below"} average.`
    return { lead: `${c.label}, ${period} ${col + 1}`, text: `${number.format(c.returned[col])} of ${number.format(c.size)} came back, ${percent.format(rate)}${open ? " so far" : ""}. ${against}` }
  }

  const move = (event: React.KeyboardEvent) => {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key]
    let { row, col } = tab
    if (event.key === "Home") col = 0
    else if (event.key === "End") col = cohorts[row].returned.length - 1
    else if (step) {
      row += step[0]
      col += step[1]
    } else return
    event.preventDefault()
    if (cohorts[row]?.returned[col] === undefined) return
    table.current?.querySelector<HTMLElement>(`[data-cell="${row}-${col}"]`)?.focus()
  }

  const detail = spot && cohorts[spot.row]?.returned[spot.col] !== undefined ? describe(spot) : null

  return (
    <DashboardPanel title={title} {...props}>
      {columns > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            {lastFull >= 0 && (
              <div>
                <p className="text-caption text-muted-foreground">
                  Still here in {period} {lastFull + 1}
                </p>
                <p className="text-figure font-medium">{percent.format(averages[lastFull]!)}</p>
              </div>
            )}
            <ToggleGroup aria-label="Unit" size="sm" value={[unit]} onValueChange={(next) => next[0] && setUnit(next[0] as "percent" | "count")}>
              <ToggleGroupItem value="percent">Percent</ToggleGroupItem>
              <ToggleGroupItem value="count">People</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="relative -mx-4 overflow-x-auto overscroll-x-contain px-4 py-1 @md:-mx-5 @md:px-5" onPointerLeave={() => setSpot(null)}>
            <table ref={table} role="grid" aria-label={title} onKeyDown={move} className="w-full border-separate border-spacing-[2px] text-caption tabular-nums">
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 z-10 bg-card pr-2 text-left font-medium text-muted-foreground">
                    Started
                  </th>
                  <th scope="col" className="pr-2 text-right font-medium text-muted-foreground">
                    People
                  </th>
                  {averages.map((_, i) => (
                    <th
                      key={i}
                      scope="col"
                      data-on={spot?.col === i || undefined}
                      className="h-6 min-w-10 text-center font-medium text-muted-foreground transition-colors duration-[160ms] data-on:text-foreground motion-reduce:transition-none"
                    >
                      <span className="sr-only">{Period} </span>
                      {i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cohorts.map((c, row) => {
                  const small = c.size < minSize
                  return (
                    <tr key={c.label}>
                      <th
                        scope="row"
                        data-on={spot?.row === row || undefined}
                        className="sticky left-0 z-10 bg-card pr-2 text-left font-medium whitespace-nowrap text-muted-foreground transition-colors duration-[160ms] data-on:text-foreground motion-reduce:transition-none"
                      >
                        {c.label}
                      </th>
                      <td className="pr-2 text-right text-muted-foreground">{number.format(c.size)}</td>
                      {c.returned.map((n, col) => {
                        const rate = n / c.size
                        const open = c.open && col === c.returned.length - 1
                        const d = describe({ row, col })
                        const aside = spot !== null && spot.row !== row && spot.col !== col
                        return (
                          <td
                            key={col}
                            data-cell={`${row}-${col}`}
                            tabIndex={tab.row === row && tab.col === col ? 0 : -1}
                            aria-label={`${d.lead}. ${d.text}`}
                            onPointerEnter={() => setSpot({ row, col })}
                            onFocus={() => {
                              setStop({ row, col })
                              setSpot({ row, col })
                            }}
                            onBlur={() => setSpot(null)}
                            style={{ backgroundColor: small ? undefined : shade(rate, max), backgroundImage: open ? HATCH : undefined }}
                            className={cn(
                              "h-8 rounded-xs text-center font-medium outline-none transition-[opacity,box-shadow] duration-[160ms] hover:shadow-[inset_0_0_0_1.5px_var(--foreground)] focus-visible:relative focus-visible:z-20 focus-visible:shadow-focus motion-reduce:transition-none pointer-coarse:h-11 pointer-coarse:min-w-11",
                              small && "bg-wash-faint font-normal text-muted-foreground",
                              aside && "opacity-40"
                            )}
                          >
                            {unit === "percent" ? percent.format(rate) : number.format(n)}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" className="sticky left-0 z-10 bg-card pt-1 pr-2 text-left font-medium">
                    Average
                  </th>
                  <td />
                  {averages.map((v, i) => (
                    <td key={i} className="h-8 pt-1 text-center font-medium">
                      {v === null ? <span className="font-normal text-muted-foreground">None</span> : percent.format(v)}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="min-h-8 text-caption text-pretty text-muted-foreground @xl/panel:min-h-4">
            {detail ? (
              <>
                <span className="font-medium text-foreground">{detail.lead}</span> {detail.text}
              </>
            ) : (
              `Columns count ${period}s since the first visit. The average uses finished ${period}s only.`
            )}
          </p>
          {(anyOpen || anySmall) && (
            <ul aria-label="Key" className="flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-muted-foreground">
              {anyOpen && (
                <li className="flex items-center gap-1.5">
                  <span aria-hidden className="h-3 w-4 rounded-dot" style={{ backgroundColor: shade(0.7, 1), backgroundImage: HATCH }} />
                  {Period} still open
                </li>
              )}
              {anySmall && (
                <li className="flex items-center gap-1.5">
                  <span aria-hidden className="h-3 w-4 rounded-dot bg-wash-on" />
                  Under {number.format(minSize)} people, not in the average
                </li>
              )}
            </ul>
          )}
        </div>
      )}
    </DashboardPanel>
  )
}

export { CohortRetention, averageAt }
export type { CohortRetentionProps, Cohort }
