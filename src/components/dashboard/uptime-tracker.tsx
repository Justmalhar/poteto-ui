"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type UptimeStatus = "operational" | "weak" | "slow" | "partial" | "outage" | "maintenance" | "none"

type UptimeDay = {
  /** ISO date, YYYY-MM-DD, read as UTC. */
  date: string
  status: UptimeStatus
  /** Minutes the service did not answer. Slow answers do not count. */
  downMinutes?: number
  incident?: { title: string; href?: string }
}

type UptimeService = { name: string; /** Oldest first. */ days: UptimeDay[] }

type UptimeTrackerProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: string
  services: UptimeService[]
}

// Trouble stands taller than a good day, so the row still reads without color.
const STATUS: Record<UptimeStatus, { label: string; tick: string }> = {
  operational: { label: "Operational", tick: "h-[38%] bg-ok" },
  // On time, but scoring below normal. A plain uptime check never sees it.
  weak: { label: "Weaker answers", tick: "h-[48%] bg-warn" },
  slow: { label: "Slow answers", tick: "h-[58%] bg-warn" },
  partial: { label: "Partly down", tick: "h-[80%] bg-ember" },
  outage: { label: "Down", tick: "h-full bg-destructive" },
  maintenance: { label: "Planned work", tick: "h-[38%] bg-transparent shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]" },
  none: { label: "No data", tick: "h-[3px] bg-rule" },
}
const ORDER = Object.keys(STATUS) as UptimeStatus[]

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })
const day = (date: string) => dateFormat.format(new Date(`${date}T00:00:00Z`))
const percent = new Intl.NumberFormat("en-US", { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 })

function duration(minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = Math.round(minutes % 60)
  return [h && `${h}h`, (m || !h) && `${m}m`].filter(Boolean).join(" ")
}

/** Share of measured minutes the service answered, or null when nothing was measured. Rounded down, so one bad minute never reads as 100%. */
function uptimeOf(days: UptimeDay[]) {
  const measured = days.filter((d) => d.status !== "none")
  if (!measured.length) return null
  const down = measured.reduce((sum, d) => sum + (d.downMinutes ?? 0), 0)
  return Math.floor((1 - down / (measured.length * 1440)) * 10_000) / 10_000
}

function describe(d: UptimeDay) {
  return [`${day(d.date)}: ${STATUS[d.status].label}`, d.downMinutes ? `down ${duration(d.downMinutes)}` : "", d.incident?.title ?? ""].filter(Boolean).join(", ")
}

function ServiceRow({ service }: { service: UptimeService }) {
  const { days } = service
  const last = days.length - 1
  const [stop, setStop] = React.useState<number | null>(null)
  const [shown, setShown] = React.useState<number | null>(null)
  const ticks = React.useRef<(HTMLButtonElement | null)[]>([])
  const id = React.useId()
  const current = shown === null ? days[last] : days[Math.min(shown, last)]
  const uptime = uptimeOf(days)
  const troubled = days.filter((d) => d.status === "slow" || d.status === "partial" || d.status === "outage")

  if (!current) return null

  const move = (event: React.KeyboardEvent, from: number) => {
    // Older ticks are not displayed in a narrow panel, so the arrows stop at the first one that is.
    const first = ticks.current.findIndex((el) => el?.offsetParent)
    const isTrouble = (i: number) => days[i].status !== "operational" && days[i].status !== "none"
    let to = from
    if (event.key === "ArrowLeft") to = from - 1
    else if (event.key === "ArrowRight") to = from + 1
    else if (event.key === "Home") to = first
    else if (event.key === "End") to = last
    else if (event.key === "PageUp") {
      do to--
      while (to > first && !isTrouble(to))
    } else if (event.key === "PageDown") {
      do to++
      while (to < last && !isTrouble(to))
    } else return
    event.preventDefault()
    ticks.current[Math.max(first, Math.min(last, to))]?.focus()
  }

  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id={id} className="min-w-0 truncate text-ui font-medium">
          {service.name}
        </h3>
        <p className="shrink-0 text-ui tabular-nums">
          {uptime === null ? <span className="text-muted-foreground">Not measured</span> : <><span className="font-medium">{percent.format(uptime)}</span> <span className="text-muted-foreground">up in {days.length} days</span></>}
        </p>
      </div>
      <p className="sr-only">
        {days.length} days from {day(days[0].date)} to {day(days[last].date)}. {troubled.length ? `${troubled.length} days with trouble. ${troubled.map(describe).join(". ")}.` : "No trouble."}
      </p>
      <div role="toolbar" aria-label={`${service.name} by day`} className="flex h-9 pointer-coarse:h-11" onPointerLeave={() => setShown(null)}>
        {days.map((d, i) => (
          <button
            key={d.date}
            ref={(el) => {
              ticks.current[i] = el
            }}
            type="button"
            tabIndex={i === (stop === null ? last : Math.min(stop, last)) ? 0 : -1}
            aria-label={describe(d)}
            data-on={shown === i || undefined}
            onPointerEnter={() => setShown(i)}
            onFocus={() => {
              setStop(i)
              setShown(i)
            }}
            onBlur={() => setShown(null)}
            onKeyDown={(event) => move(event, i)}
            className={cn(
              "group/tick flex h-full min-w-0 flex-1 items-end px-px outline-none first:pl-0 last:pr-0",
              last - i >= 60 && "hidden @xl/panel:flex",
              last - i >= 30 && last - i < 60 && "hidden @md/panel:flex"
            )}
          >
            <span
              className={cn(
                "w-full rounded-dot transition-[height,opacity] duration-[160ms] ease-out-soft group-focus-visible/tick:shadow-focus motion-reduce:transition-none",
                shown !== null && shown !== i && "opacity-55",
                STATUS[d.status].tick
              )}
            />
          </button>
        ))}
      </div>
      <div className="flex min-h-4 items-baseline justify-between gap-3 text-caption">
        <p className="min-w-0 truncate">
          <span className="font-medium tabular-nums">{shown === null ? "Today" : day(current.date)}</span>{" "}
          <span className="text-muted-foreground">
            {STATUS[current.status].label}
            {current.downMinutes ? ` for ${duration(current.downMinutes)}` : ""}
            {current.incident && shown !== null ? `, ${current.incident.title}` : ""}
          </span>
        </p>
        <p className="shrink-0 text-muted-foreground tabular-nums">
          {days.length > 30 && <span className="@md/panel:hidden">Last 30 days</span>}
          <span className={cn(days.length > 30 && "hidden @md/panel:inline", days.length > 60 && "@xl/panel:hidden")}>Last {Math.min(60, days.length)} days</span>
          {days.length > 60 && <span className="hidden @xl/panel:inline">Last {days.length} days</span>}
        </p>
      </div>
    </div>
  )
}

/** Every bad day in one list, newest first. */
function Incidents({ services }: { services: UptimeService[] }) {
  const items = services
    .flatMap((s) => s.days.filter((d) => d.incident).map((d) => ({ ...d, service: s.name })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
  if (!items.length) return null
  return (
    <div className="border-t border-border pt-3">
      <h3 className="text-caption font-medium text-muted-foreground">Recent incidents</h3>
      <ul className="mt-1.5 flex flex-col gap-1.5">
        {items.map((d) => (
          <li key={d.date + d.service} className="flex items-baseline gap-2 text-ui">
            <span aria-hidden className="flex h-3 w-1 shrink-0 items-end self-center">
              <span className={cn("w-full rounded-dot", STATUS[d.status].tick)} />
            </span>
            <span className="min-w-0 flex-1">
              {d.incident!.href ? (
                <a href={d.incident!.href} className="hit-area rounded-xs underline decoration-rule underline-offset-4 outline-none hover:decoration-current focus-visible:shadow-focus">
                  {d.incident!.title}
                </a>
              ) : (
                d.incident!.title
              )}{" "}
              <span className="block text-muted-foreground @md/panel:inline">{d.service}</span>
            </span>
            <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{day(d.date).replace(/, \d+$/, "")}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function UptimeTracker({ title = "Uptime", services, ...props }: UptimeTrackerProps) {
  const used = ORDER.filter((status) => services.some((s) => s.days.some((d) => d.status === status)))
  return (
    <DashboardPanel title={title} {...props}>
      <div className="flex flex-col gap-5 pt-1">
        {services.map((service) => (
          <ServiceRow key={service.name} service={service} />
        ))}
      </div>
      <ul aria-label="Key" className="flex flex-wrap gap-x-4 gap-y-1.5 text-caption text-muted-foreground">
        {used.map((status) => (
          <li key={status} className="flex items-center gap-1.5">
            <span aria-hidden className="flex h-3.5 w-1 items-end">
              <span className={cn("w-full rounded-dot", STATUS[status].tick)} />
            </span>
            {STATUS[status].label}
          </li>
        ))}
      </ul>
      <Incidents services={services} />
    </DashboardPanel>
  )
}

export { UptimeTracker, uptimeOf }
export type { UptimeTrackerProps, UptimeService, UptimeDay, UptimeStatus }
