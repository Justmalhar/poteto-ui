"use client"

import * as React from "react"
import { ArrowLeftIcon, ChevronDownIcon, SearchIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { StatusIcon, STATUS_LABELS } from "@/components/ui/status-icon"
import { AgentSchedule, describeSchedule, type Schedule, type ScheduleOverlap } from "@/components/ai/agent-schedule"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { clockOf, DAY, HOUR, nextRuns, planOf, sayWait, sayWhen, wall, zoneName, type JobRun, type Say, type ScheduleJob } from "@/components/dashboard/schedules-model"

type SchedulesProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: React.ReactNode
  jobs: ScheduleJob[]
  /** Epoch milliseconds. Pass the time of the request, then move it every minute. */
  now: number
  /** IANA name of the reader's own time zone. Every time on the panel uses it. */
  timeZone: string
  onSave?: (id: string, schedule: Schedule, overlap: ScheduleOverlap) => void
  onActiveChange?: (id: string, active: boolean) => void
  onRunNow?: (id: string) => void
  /** What to do about missed runs: start one now to catch up, or leave them. */
  onMissed?: (id: string, choice: "run" | "leave") => void
  onOpenRun?: (id: string, run: JobRun) => void
  /** The job shown at the start. In a narrow panel it takes the place of the list. */
  defaultOpen?: string
  /** Turns "17:30" into the way your readers write it. */
  formatTime?: (time: string) => string
}

type Row = { job: ScheduleJob; next?: number; group: "look" | "next" | "off" }

const GROUPS = { look: "Needs a look", next: "Up next", off: "Off" } as const
// Past this many jobs a search is quicker than reading.
const SEARCH_AT = 12

const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

function groupOf(job: ScheduleJob): Row["group"] {
  if (job.status === "paused") return "off"
  return job.status === "stopped" || job.missed?.length || job.runs?.[0]?.status === "failed" ? "look" : "next"
}

/** The next 24 hours on one line. Jobs that start in the same minute stand on each other. */
function DayStrip({ rows, active, now, timeZone, formatTime = (time) => time }: Say & { rows: Row[]; active?: string }) {
  const starts = React.useMemo(() => {
    const byTime = new Map<number, string[]>()
    for (const { job, next } of rows) {
      if (next === undefined) continue
      for (const at of nextRuns(job.schedule, { after: now, timeZone: job.timeZone, count: Infinity, until: now + DAY })) byTime.set(at, [...(byTime.get(at) ?? []), job.id])
    }
    return [...byTime].sort((a, b) => a[0] - b[0])
  }, [rows, now])
  const total = starts.reduce((sum, [, ids]) => sum + ids.length, 0)
  const busiest = starts.reduce<[number, string[]] | undefined>((top, start) => (!top || start[1].length > top[1].length ? start : top), undefined)
  const peak = busiest?.[1].length ?? 0
  const left = (at: number) => `${((at - now) / DAY) * 100}%`
  const firstHour = Math.ceil(now / HOUR) * HOUR
  const hours = Array.from({ length: 24 }, (_, i) => firstHour + i * HOUR).filter((at) => wall(at, timeZone).getUTCHours() % 6 === 0 && at - now > 5 * HOUR && at - now < 23 * HOUR)
  const sentence = !total
    ? "Nothing starts in the next 24 hours."
    : `${plural(total, "run")} in the next 24 hours.${peak > 1 ? ` Busiest at ${formatTime(clockOf(busiest![0], timeZone))}, when ${peak} start together.` : ""}`

  return (
    <div className="rounded-sm bg-wash-faint px-3.5 pt-3 pb-2.5">
      <p className="text-ui font-medium text-pretty tabular-nums">{sentence}</p>
      <div aria-hidden className="relative mt-1 h-11 border-b border-border">
        {starts.map(([at, ids]) => {
          const on = active !== undefined && ids.includes(active)
          return (
            <span key={at} style={{ left: left(at), height: `${30 + (ids.length / Math.max(peak, 3)) * 50}%` }} className={cn("absolute bottom-0 flex w-[3px] -translate-x-1/2 justify-center rounded-t-dot transition-colors duration-[160ms] motion-reduce:transition-none", on ? "z-1 bg-foreground" : "bg-ink-36")}>
              {peak > 1 && at === busiest![0] && <span className="absolute bottom-full text-meta font-medium tabular-nums">{peak}</span>}
            </span>
          )
        })}
      </div>
      <div aria-hidden className="relative mt-1 h-4 text-caption text-muted-foreground tabular-nums">
        <span className="absolute left-0">Now</span>
        {hours.map((at) => (
          <span key={at} style={{ left: left(at) }} className="absolute -translate-x-1/2 whitespace-nowrap">
            {formatTime(clockOf(at, timeZone))}
          </span>
        ))}
      </div>
    </div>
  )
}

const TICK: Record<JobRun["status"], string> = {
  done: "bg-ink-36",
  running: "bg-foreground motion-safe:animate-pulse",
  failed: "bg-destructive",
  skipped: "bg-transparent shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]",
}

function History({ runs, say, onOpenRun }: { runs: JobRun[]; say: Say; onOpenRun?: (run: JobRun) => void }) {
  const finished = runs.filter((run) => run.status !== "running")
  const timed = finished.filter((run) => run.status === "done" && run.minutes !== undefined)
  const longest = Math.max(1, ...runs.map((run) => run.minutes ?? 0))
  const count = (status: JobRun["status"], word: string) => {
    const n = finished.filter((run) => run.status === status).length
    return n ? `${n} ${word}` : ""
  }
  const facts = [
    count("done", "worked"),
    count("failed", "failed"),
    count("skipped", "skipped"),
    timed.length ? `${Math.round(timed.reduce((sum, run) => sum + run.minutes!, 0) / timed.length)} min on average` : "",
  ].filter(Boolean)
  return (
    <Collapsible className="px-4 pb-3">
      <div className="flex items-end justify-between gap-4 border-t border-border pt-3">
        <div className="min-w-0">
          <p className="text-ui font-medium">Last {plural(finished.length, "run")}</p>
          <p className="mt-0.5 text-caption text-pretty text-muted-foreground tabular-nums">{facts.join(", ")}</p>
        </div>
        <div aria-hidden className="flex h-8 shrink-0 items-end gap-[3px]">
          {runs.slice(0, 20).reverse().map((run) => (
            <span
              key={run.id}
              style={{ height: run.status === "failed" ? "100%" : run.status === "skipped" ? 6 : `${22 + ((run.minutes ?? 0) / longest) * 60}%` }}
              className={cn("w-[5px] rounded-dot", TICK[run.status])}
            />
          ))}
        </div>
      </div>
      <CollapsibleTrigger className="group/history -mx-1.5 mt-1.5 flex h-7 items-center gap-1 px-1.5 text-ui font-medium text-muted-foreground hover:text-foreground pointer-coarse:h-11">
        All runs
        <ChevronDownIcon aria-hidden className="size-3.5 transition-transform duration-[220ms] ease-out-soft group-data-panel-open/history:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="pt-1">
          {runs.map((run) => {
            const body = (
              <>
                <StatusIcon aria-hidden status={run.status} className="mt-px size-3.5" />
                <span className="min-w-0 flex-1">
                  <span className="block text-ui font-medium tabular-nums">
                    {sayWhen(run.at, say)}
                    <span className="sr-only">, {STATUS_LABELS[run.status]}</span>
                  </span>
                  {run.note && <span className="block text-caption text-pretty text-muted-foreground">{run.note}</span>}
                </span>
                {run.minutes !== undefined && <span className="shrink-0 text-caption/[17px] text-muted-foreground tabular-nums">{run.minutes} min</span>}
              </>
            )
            return (
              <li key={run.id}>
                {onOpenRun ? (
                  <button type="button" onClick={() => onOpenRun(run)} className="-mx-1.5 flex w-[calc(100%+12px)] items-start gap-2 rounded-xs px-1.5 py-1 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] motion-reduce:transition-none pointer-coarse:min-h-11">
                    {body}
                  </button>
                ) : (
                  <span className="flex items-start gap-2 py-1">{body}</span>
                )}
              </li>
            )
          })}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

function Schedules({
  title = "Schedules",
  jobs,
  now,
  timeZone,
  onSave,
  onActiveChange,
  onRunNow,
  onMissed,
  onOpenRun,
  defaultOpen,
  formatTime,
  state,
  ...props
}: SchedulesProps) {
  const [openId, setOpenId] = React.useState<string | null>(defaultOpen ?? null)
  const [query, setQuery] = React.useState("")
  const [draft, setDraft] = React.useState<{ id: string; schedule: Schedule } | null>(null)
  const listRef = React.useRef<HTMLDivElement>(null)
  const detailRef = React.useRef<HTMLDivElement>(null)
  const moved = React.useRef<string | null>(null)
  const say: Say = { now, timeZone, formatTime }

  const rows = React.useMemo(() => {
    const order = Object.keys(GROUPS)
    return jobs
      .map((job): Row => ({ job, group: groupOf(job), next: job.status === "paused" || job.status === "stopped" ? undefined : nextRuns(job.schedule, { after: now, timeZone: job.timeZone, count: 1 })[0] }))
      .sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || (a.next ?? Infinity) - (b.next ?? Infinity) || a.job.title.localeCompare(b.job.title, "en"))
  }, [jobs, now])
  const words = query.trim().toLowerCase()
  const shown = words ? rows.filter(({ job }) => `${job.title} ${job.agent}`.toLowerCase().includes(words)) : rows
  // A wide panel always shows a job beside the list. A narrow one waits until someone opens it.
  const current = rows.find(({ job }) => job.id === openId) ?? shown[0] ?? rows[0]
  const job = current?.job
  const plan = job && planOf(job, say)
  const look = rows.filter((row) => row.group === "look").length
  const on = rows.filter((row) => row.next !== undefined).length

  React.useEffect(() => {
    const id = moved.current
    if (id === null) return
    moved.current = null
    const row = listRef.current?.querySelector<HTMLElement>(`[data-row="${CSS.escape(id)}"]`)
    if (openId === null) row?.focus()
    else if (!row?.offsetParent) detailRef.current?.focus()
  }, [openId])

  const open = (id: string | null) => {
    moved.current = id ?? openId
    setOpenId(id)
    setDraft(null)
  }
  const onListKeyDown = (event: React.KeyboardEvent) => {
    const buttons = [...listRef.current!.querySelectorAll<HTMLElement>("[data-row]")]
    const from = buttons.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: from + 1, ArrowUp: from - 1, Home: 0, End: buttons.length - 1 }[event.key]
    if (from < 0 || to === undefined) return
    event.preventDefault()
    buttons[Math.max(0, Math.min(buttons.length - 1, to))].focus()
  }
  const stop = shown.some((row) => row.job.id === job?.id) ? job?.id : shown[0]?.job.id

  return (
    <DashboardPanel
      title={title}
      description={`${on} on${look ? `, ${look} ${look === 1 ? "needs" : "need"} a look` : ""}. Times are on your clock, ${zoneName(timeZone)}.`}
      state={state ?? (jobs.length ? undefined : { type: "empty", title: "Nothing runs on a schedule yet", description: "Give an agent a time to run and its next five runs show up here." })}
      {...props}
    >
      <DayStrip rows={rows} active={job?.id} {...say} />
      <div className="grid min-w-0 items-start gap-5 @2xl/panel:grid-cols-[minmax(0,1fr)_minmax(0,22.5rem)]">
        <div className={cn("flex min-w-0 flex-col gap-2", openId !== null && "@max-2xl/panel:hidden")}>
          {jobs.length > SEARCH_AT && (
            <InputGroup className="h-9">
              <InputGroupAddon>
                <SearchIcon aria-hidden />
              </InputGroupAddon>
              <InputGroupInput type="search" aria-label="Find a schedule" placeholder={`Find in ${jobs.length} schedules`} value={query} onChange={(event) => setQuery(event.target.value)} />
            </InputGroup>
          )}
          <div ref={listRef} onKeyDown={onListKeyDown} className={cn("-mx-2 flex flex-col gap-3 px-2", jobs.length > SEARCH_AT && "max-h-[34rem] overflow-y-auto overscroll-contain pb-1")}>
            {(Object.keys(GROUPS) as Row["group"][]).map((group) => {
              const members = shown.filter((row) => row.group === group)
              if (!members.length) return null
              return (
                <section key={group} aria-label={GROUPS[group]}>
                  <h3 className="flex justify-between pb-1 text-caption font-medium text-muted-foreground">
                    {GROUPS[group]}
                    <span className="tabular-nums">{members.length}</span>
                  </h3>
                  <ul className="-mx-2 flex flex-col gap-px">
                    {members.map((row) => (
                      <JobRow key={row.job.id} row={row} say={say} selected={row.job.id === job?.id} tabbable={row.job.id === stop} onOpen={open} />
                    ))}
                  </ul>
                </section>
              )
            })}
            {!shown.length && <p className="py-6 text-center text-ui text-muted-foreground">No schedule matches {`"${query.trim()}"`}.</p>}
          </div>
        </div>
        {job && (
          <div
            ref={detailRef}
            role="group"
            aria-label={job.title}
            tabIndex={-1}
            onKeyDown={(event) => {
              if (event.key === "Escape" && openId !== null && !event.defaultPrevented) open(null)
            }}
            className={cn("flex min-w-0 flex-col gap-2 rounded-md outline-none", openId === null && "@max-2xl/panel:hidden")}
          >
            <Button variant="ghost" size="sm" className="-ml-2 self-start @2xl/panel:hidden" onClick={() => open(null)}>
              <ArrowLeftIcon aria-hidden data-icon="inline-start" />
              All schedules
            </Button>
            {!!job.missed?.length && (
              <div className="rounded-md bg-[color-mix(in_srgb,var(--pt-warn)_12%,var(--card))] p-3.5">
                <div className="flex items-start gap-2.5">
                  <TriangleAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-warn" />
                  <div className="min-w-0">
                    <p className="text-ui font-medium text-pretty">{job.missed.length === 1 ? "A run was" : `${job.missed.length} runs were`} missed</p>
                    <p className="mt-0.5 text-ui font-normal text-pretty">
                      Nothing started {job.missed.slice(0, 3).map((at) => sayWhen(at, say).replace(/^(Today|Yesterday)/, (day) => day.toLowerCase())).join(" or ")}
                      {job.missed.length > 3 && `, and ${job.missed.length - 3} more times`}.
                    </p>
                  </div>
                </div>
                {onMissed && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 pl-6.5">
                    <Button size="sm" onClick={() => { detailRef.current?.focus({ preventScroll: true }); onMissed(job.id, "run") }}>Run once now</Button>
                    <Button size="sm" variant="ghost" onClick={() => { detailRef.current?.focus({ preventScroll: true }); onMissed(job.id, "leave") }}>Leave {job.missed.length === 1 ? "it" : "them"}</Button>
                  </div>
                )}
              </div>
            )}
            <div className="min-w-0 rounded-md bg-card shadow-ring">
              <AgentSchedule
                key={job.id}
                stroke={false}
                className="rounded-md"
                title={job.title}
                schedule={job.schedule}
                timeZone={zoneName(job.timeZone)}
                overlap={job.overlap}
                plan={plan!}
                draftPlan={draft?.id === job.id ? planOf({ ...job, schedule: draft.schedule }, say) : undefined}
                onDraftChange={(schedule) => setDraft({ id: job.id, schedule })}
                onSave={onSave && ((schedule, overlap) => onSave(job.id, schedule, overlap))}
                status={job.status}
                reason={job.reason}
                runs={job.runs?.map((run) => ({ id: run.id, status: run.status, time: sayWhen(run.at, say), note: run.note })) ?? []}
                onActiveChange={onActiveChange && ((active) => onActiveChange(job.id, active))}
                onRunNow={onRunNow && (() => onRunNow(job.id))}
                formatTime={formatTime}
              />
              {(job.runs?.length ?? 0) > 3 && <History key={`${job.id} history`} runs={job.runs!} say={say} onOpenRun={onOpenRun && ((run) => onOpenRun(job.id, run))} />}
            </div>
          </div>
        )}
      </div>
    </DashboardPanel>
  )
}

function JobRow({ row: { job, next }, say, selected, tabbable, onOpen }: { row: Row; say: Say; selected: boolean; tabbable: boolean; onOpen: (id: string) => void }) {
  const last = job.runs?.[0]
  const running = last?.status === "running"
  const trouble = job.status === "stopped" ? "Paused itself" : job.missed?.length ? `${plural(job.missed.length, "run")} missed` : last?.status === "failed" ? "Last run failed" : undefined
  const icon = job.status === "stopped" ? "failed" : job.missed?.length ? "warning" : (last?.status ?? "queued")
  const [day, time] = next === undefined ? [] : sayWhen(next, say).split(/, (.*)/)
  return (
    <li className="[contain-intrinsic-size:auto_3.25rem] [content-visibility:auto]">
      <button
        type="button"
        data-row={job.id}
        tabIndex={tabbable ? 0 : -1}
        aria-current={selected || undefined}
        onClick={() => onOpen(job.id)}
        className={cn(
          "grid w-full grid-cols-[1rem_minmax(0,1fr)_auto] gap-x-2.5 rounded-sm px-2 py-2 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-[inset_0_0_0_2px_var(--ring)] motion-reduce:transition-none",
          selected && "@2xl/panel:bg-wash-on"
        )}
      >
        <StatusIcon aria-hidden status={icon} className="mt-0.5 size-4" />
        <span className="min-w-0">
          <span className="block truncate text-label font-medium">{job.title}</span>
          <span className="mt-0.5 block truncate text-caption text-ink-3">
            {trouble && <span className="font-medium text-foreground">{trouble}. </span>}
            {describeSchedule(job.schedule, job.timeZone === say.timeZone ? undefined : zoneName(job.timeZone), say.formatTime)}
          </span>
        </span>
        <span className="text-right">
          <span className="block text-ui/[18px] font-medium tabular-nums">{running ? "Running" : next === undefined ? "Off" : day === "Today" ? time : day === "Tomorrow" ? `Tomorrow` : day}</span>
          {next !== undefined && <span className="mt-0.5 block text-caption text-ink-3 tabular-nums">{running || day === "Today" ? sayWait(next, say.now) : time}</span>}
        </span>
      </button>
    </li>
  )
}

export { Schedules }
export type { JobRun, ScheduleJob, SchedulesProps }
