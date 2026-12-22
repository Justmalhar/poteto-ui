"use client"

import * as React from "react"
import { CalendarClockIcon, GlobeIcon, PauseIcon, PencilIcon, PlayIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusIcon, STATUS_LABELS, type Status } from "@/components/ui/status-icon"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { RunCard, RunCardFooter, RunCardHead, type RunCardProps } from "@/components/ai/run-card"

type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun"

/** Times are 24 hour clock text, such as "09:00", in the time zone of the schedule. */
type Schedule =
  | { repeat: "hourly"; every: number }
  | { repeat: "daily"; time: string }
  | { repeat: "weekly"; days: Weekday[]; time: string }
  | { repeat: "monthly"; day: number; time: string }

type ScheduleRun = {
  id: string
  status: Extract<Status, "running" | "done" | "failed" | "skipped">
  /** When, already in words, such as "Today, 09:00". */
  time: string
  /** What came of it, or why it was skipped. */
  note?: string
}

/** What your server works out for a schedule. All of it is text, because dates depend on the clock and the time zone. */
type SchedulePlan = {
  /** The next runs in words. Three work best. */
  next: string[]
  /** Such as "About $2.60 a month". */
  cost?: string
  /** Something to know, such as a clock change between now and the third run. */
  note?: string
  /** Why this schedule is not allowed. Blocks Save. */
  error?: string
}

const DAYS: { id: Weekday; short: string; name: string }[] = [
  { id: "mon", short: "M", name: "Monday" },
  { id: "tue", short: "T", name: "Tuesday" },
  { id: "wed", short: "W", name: "Wednesday" },
  { id: "thu", short: "T", name: "Thursday" },
  { id: "fri", short: "F", name: "Friday" },
  { id: "sat", short: "S", name: "Saturday" },
  { id: "sun", short: "S", name: "Sunday" },
]
const HOURS = [1, 2, 3, 4, 6, 8, 12]

const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th")}`
const list = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`)

/** Says a schedule in one sentence, such as "Every weekday at 09:00, Lisbon time". */
function describeSchedule(schedule: Schedule, timeZone?: string, formatTime = (time: string) => time) {
  const zone = timeZone ? `, ${timeZone}` : ""
  if (schedule.repeat === "hourly") return schedule.every === 1 ? "Every hour" : `Every ${schedule.every} hours`
  const at = `at ${formatTime(schedule.time)}${zone}`
  if (schedule.repeat === "daily") return `Every day ${at}`
  if (schedule.repeat === "monthly") return `On the ${ordinal(schedule.day)} of every month${schedule.day > 28 ? ", or the last day of a shorter one," : ""} ${at}`
  const days = DAYS.filter((day) => schedule.days.includes(day.id))
  const key = days.map((day) => day.short).join("")
  if (days.length === 7) return `Every day ${at}`
  if (key === "MTWTF") return `Every weekday ${at}`
  if (key === "SS") return `Every Saturday and Sunday ${at}`
  return `Every ${list(days.map((day) => day.name))} ${at}`
}

function problemOf(schedule: Schedule) {
  if (schedule.repeat === "weekly" && schedule.days.length === 0) return "Pick at least one day."
  if (schedule.repeat !== "hourly" && !schedule.time) return "Set a time."
}

// Keeps the time and the days someone already set when they try another kind of repeat.
function convert(from: Schedule, repeat: Schedule["repeat"]): Schedule {
  const time = "time" in from ? from.time : "09:00"
  if (repeat === "hourly") return { repeat, every: 4 }
  if (repeat === "daily") return { repeat, time }
  if (repeat === "weekly") return { repeat, time, days: ["mon", "tue", "wed", "thu", "fri"] }
  return { repeat, time, day: 1 }
}

function FormRow({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
  const Label = htmlFor ? "label" : "span"
  return (
    <div className="grid min-w-0 items-center gap-x-3 gap-y-1.5 @sm:min-h-8 @sm:grid-cols-[7rem_minmax(0,1fr)]">
      <Label htmlFor={htmlFor} className="text-ui font-medium text-muted-foreground">{label}</Label>
      <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

function NextRuns({ plan, off }: { plan?: SchedulePlan; off?: boolean }) {
  return (
    <div className="min-w-0 flex-1 basis-52">
      <p className="text-caption text-muted-foreground">{off ? "Would run next" : "Next runs"}</p>
      {plan ? (
        <ol className="mt-1.5 flex flex-col gap-1.5">
          {plan.next.map((time, index) => (
            <li key={index} className={cn("text-ui font-medium tabular-nums", (off || index > 0) && "text-muted-foreground")}>{time}</li>
          ))}
        </ol>
      ) : (
        <div aria-hidden className="mt-1.5 flex flex-col gap-1.5">
          {[0, 1, 2].map((row) => <Skeleton key={row} className="my-[2.5px] h-3 w-36" />)}
        </div>
      )}
    </div>
  )
}

type EditorProps = {
  draft: Schedule
  overlap: ScheduleOverlap
  timeZone: string
  plan?: SchedulePlan
  sentence: string
  isNew: boolean
  onChange: (schedule: Schedule) => void
  onOverlapChange: (overlap: ScheduleOverlap) => void
  onCancel?: () => void
  onSave: () => void
}

function Editor({ draft, overlap, timeZone, plan, sentence, isNew, onChange, onOverlapChange, onCancel, onSave }: EditorProps) {
  const id = React.useId()
  const problem = problemOf(draft) ?? plan?.error
  return (
    <form
      aria-label="Schedule"
      onSubmit={(event) => {
        event.preventDefault()
        if (!problem) onSave()
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !onCancel) return
        event.stopPropagation()
        onCancel()
      }}
    >
      <div className="flex flex-col gap-3 px-2 pt-2 pb-1 @sm:gap-2 @sm:pl-8.5">
        <FormRow label="Repeat" htmlFor={`${id}-repeat`}>
          <NativeSelect id={`${id}-repeat`} size="sm" data-first="" className="pointer-coarse:[&_select]:h-11!" value={draft.repeat} onChange={(event) => onChange(convert(draft, event.target.value as Schedule["repeat"]))}>
            <NativeSelectOption value="hourly">Every few hours</NativeSelectOption>
            <NativeSelectOption value="daily">Every day</NativeSelectOption>
            <NativeSelectOption value="weekly">On some days</NativeSelectOption>
            <NativeSelectOption value="monthly">Every month</NativeSelectOption>
          </NativeSelect>
          {draft.repeat === "hourly" && (
            <NativeSelect aria-label="Hours between runs" size="sm" className="pointer-coarse:[&_select]:h-11!" value={draft.every} onChange={(event) => onChange({ ...draft, every: Number(event.target.value) })}>
              {HOURS.map((hours) => <NativeSelectOption key={hours} value={hours}>{hours === 1 ? "1 hour apart" : `${hours} hours apart`}</NativeSelectOption>)}
            </NativeSelect>
          )}
          {draft.repeat === "monthly" && (
            <NativeSelect aria-label="Day of the month" size="sm" className="pointer-coarse:[&_select]:h-11!" value={draft.day} onChange={(event) => onChange({ ...draft, day: Number(event.target.value) })}>
              {Array.from({ length: 31 }, (_, index) => <NativeSelectOption key={index} value={index + 1}>on the {ordinal(index + 1)}</NativeSelectOption>)}
            </NativeSelect>
          )}
        </FormRow>
        {draft.repeat === "weekly" && (
          <FormRow label="Days">
            <ToggleGroup multiple spacing={1} variant="outline" size="sm" aria-label="Days" value={draft.days} onValueChange={(days) => onChange({ ...draft, days: days as Weekday[] })} className="flex-wrap">
              {DAYS.map((day) => (
                <ToggleGroupItem key={day.id} value={day.id} aria-label={day.name} className="w-7 px-0 data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:hover:bg-primary pointer-coarse:h-9 pointer-coarse:w-9">
                  {day.short}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </FormRow>
        )}
        {draft.repeat !== "hourly" && (
          <FormRow label="Time" htmlFor={`${id}-time`}>
            <Input id={`${id}-time`} type="time" value={draft.time} aria-invalid={!draft.time || undefined} onChange={(event) => onChange({ ...draft, time: event.target.value })} className="h-7 w-auto px-2.5 tabular-nums md:text-ui pointer-coarse:h-11 dark:scheme-dark" />
            <span className="text-ui font-normal text-muted-foreground">{timeZone}</span>
          </FormRow>
        )}
        <FormRow label="If still running" htmlFor={`${id}-overlap`}>
          <NativeSelect id={`${id}-overlap`} size="sm" className="pointer-coarse:[&_select]:h-11!" value={overlap} onChange={(event) => onOverlapChange(event.target.value as ScheduleOverlap)}>
            <NativeSelectOption value="skip">Skip the new run</NativeSelectOption>
            <NativeSelectOption value="wait">Start it afterwards</NativeSelectOption>
          </NativeSelect>
        </FormRow>
      </div>
      <div className="mx-2 mt-3 rounded-sm bg-wash-faint px-3 py-2.5 @sm:ml-8.5">
        <p role="status" className={cn("text-ui font-medium text-pretty", problem && "text-destructive-ink")}>{problem ?? `${sentence}.`}</p>
        {!problem && (
          <div className="mt-2.5 flex flex-wrap gap-x-6 gap-y-3">
            <NextRuns plan={plan} />
            {(!plan || plan.cost) && (
              <div className="min-w-0 basis-36">
                <p className="text-caption text-muted-foreground">Cost</p>
                {plan ? <p className="mt-1.5 text-ui font-medium text-pretty tabular-nums">{plan.cost}</p> : <Skeleton className="mt-2 h-3 w-28" />}
              </div>
            )}
          </div>
        )}
        {!problem && plan?.note && <p className="mt-2.5 text-ui font-normal text-pretty text-muted-foreground">{plan.note}</p>}
      </div>
      <RunCardFooter className="pt-3">
        {onCancel && <Button type="button" variant="ghost" size="sm" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" size="sm" disabled={!!problem || !plan}>{isNew ? "Start schedule" : "Save"}</Button>
      </RunCardFooter>
    </form>
  )
}

type ScheduleOverlap = "skip" | "wait"

type AgentScheduleProps = Omit<RunCardProps, "morph" | "announce" | "children" | "title"> & {
  /** What the agent does each time. */
  title: string
  schedule: Schedule
  /** Named the way people say it, such as "Lisbon time". */
  timeZone: string
  /** The runs and cost of the saved schedule. */
  plan: SchedulePlan
  /** The same for the one being edited. Leave it out while you work it out. */
  draftPlan?: SchedulePlan
  /** Called when editing starts and on every change. Work out draftPlan from it. */
  onDraftChange?: (schedule: Schedule) => void
  onSave?: (schedule: Schedule, overlap: ScheduleOverlap) => void
  /** What happens when a run is due and the last one has not finished. */
  overlap?: ScheduleOverlap
  status?: "active" | "paused" | "stopped"
  /** Why the schedule turned itself off, such as "Paused after 3 failures in a row." Shown while the status is stopped. */
  reason?: string
  /** Newest first. Empty means it never ran. */
  runs?: ScheduleRun[]
  onActiveChange?: (active: boolean) => void
  onRunNow?: () => void
  onOpenRun?: (run: ScheduleRun) => void
  /** Set it when the person is in another time zone than the schedule. */
  zoneChange?: { to: string; detail: string }
  onZoneChange?: (choice: "keep" | "move") => void
  /** For a schedule that does not exist yet: starts in the editor. */
  isNew?: boolean
  /** Turns "17:30" into the way your readers write it. */
  formatTime?: (time: string) => string
}

function AgentSchedule({
  title,
  schedule,
  timeZone,
  plan,
  draftPlan,
  onDraftChange,
  onSave,
  overlap = "skip",
  status = "active",
  reason,
  runs = [],
  onActiveChange,
  onRunNow,
  onOpenRun,
  zoneChange,
  onZoneChange,
  isNew = false,
  formatTime,
  className,
  ...props
}: AgentScheduleProps) {
  const root = React.useRef<HTMLDivElement>(null)
  const moved = React.useRef(false)
  const [editing, setEditing] = React.useState(isNew)
  const [draft, setDraft] = React.useState(schedule)
  const [draftOverlap, setDraftOverlap] = React.useState(overlap)
  const open = editing && !!onSave
  const off = status !== "active"
  const sentence = describeSchedule(schedule, timeZone, formatTime)
  const running = runs[0]?.status === "running"

  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    root.current?.querySelector<HTMLElement>(open ? "[data-first]:is(select), [data-first] select" : "[data-edit]")?.focus({ preventScroll: true })
  }, [open])

  const show = (next: boolean) => {
    moved.current = true
    setEditing(next)
  }
  const change = (next: Schedule) => {
    setDraft(next)
    onDraftChange?.(next)
  }

  const Icon = status === "active" ? CalendarClockIcon : PauseIcon
  const word = { active: "On", paused: "Paused", stopped: "Paused itself" }[status]

  return (
    <RunCard
      data-slot="agent-schedule"
      data-status={status}
      aria-label={`Schedule: ${title}`}
      morph
      announce={open ? "" : `${title}. ${word}. ${status === "stopped" && reason ? reason : sentence}`}
      className={className}
      {...props}
    >
      <div ref={root} className="contents">
        <RunCardHead
          icon={status === "stopped" ? <StatusIcon aria-hidden status="failed" /> : <Icon aria-hidden className="size-4 text-ink-3" />}
          title={title}
          detail={open ? (isNew ? "Choose when it runs" : `Now: ${sentence[0].toLowerCase()}${sentence.slice(1)}`) : sentence}
          close={
            !open && onActiveChange ? (
              <label className="flex h-7 items-center gap-2 text-ui font-medium text-muted-foreground">
                {off ? "Off" : "On"}
                <Switch size="sm" aria-label={`Run ${title} on schedule`} checked={!off} onCheckedChange={(on) => onActiveChange(on)} />
              </label>
            ) : undefined
          }
        />
        {open ? (
          <Editor
            draft={draft}
            overlap={draftOverlap}
            timeZone={timeZone}
            plan={draftPlan}
            sentence={describeSchedule(draft, timeZone, formatTime)}
            isNew={isNew}
            onChange={change}
            onOverlapChange={setDraftOverlap}
            onCancel={isNew ? undefined : () => show(false)}
            onSave={() => {
              onSave(draft, draftOverlap)
              show(false)
            }}
          />
        ) : (
          <>
            {status === "stopped" && reason && (
              <p className="mx-2 mt-1 rounded-sm bg-[color-mix(in_srgb,var(--destructive)_8%,var(--card))] px-3 py-2.5 text-ui font-normal text-pretty @sm:ml-8.5">{reason}</p>
            )}
            {zoneChange && (
              <div className="mx-2 mt-1 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-wash-faint px-3 py-2.5 @sm:ml-8.5">
                <GlobeIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
                <p className="min-w-0 flex-1 basis-48 text-ui font-normal text-pretty">{zoneChange.detail}</p>
                {onZoneChange && (
                  <span className="flex flex-wrap gap-1.5">
                    <Button type="button" variant="ghost" size="sm" onClick={() => onZoneChange("move")}>Move to {zoneChange.to}</Button>
                    <Button type="button" variant="secondary" size="sm" onClick={() => onZoneChange("keep")}>Keep {timeZone}</Button>
                  </span>
                )}
              </div>
            )}
            <div className="flex flex-wrap gap-x-6 gap-y-4 px-2 pt-3 pb-1 @sm:pl-8.5">
              <NextRuns plan={plan} off={off} />
              <div className="min-w-0 flex-1 basis-52">
                <p className="text-caption text-muted-foreground">Last runs</p>
                {runs.length === 0 ? (
                  <p className="mt-1.5 text-ui font-normal text-muted-foreground">It has not run yet.</p>
                ) : (
                  <ul className="mt-1.5 flex flex-col gap-1.5">
                    {runs.slice(0, 3).map((run) => {
                      const body = (
                        <>
                          <StatusIcon aria-hidden status={run.status} className="mt-px size-3.5" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-ui font-medium tabular-nums">{run.time}<span className="sr-only">, {STATUS_LABELS[run.status]}</span></span>
                            {run.note && <span className="block text-caption text-pretty text-muted-foreground">{run.note}</span>}
                          </span>
                        </>
                      )
                      return (
                        <li key={run.id}>
                          {onOpenRun ? (
                            <button type="button" onClick={() => onOpenRun(run)} className="-mx-1.5 -my-0.5 flex w-[calc(100%+12px)] items-start gap-2 rounded-xs px-1.5 py-0.5 text-left outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus motion-reduce:transition-none pointer-coarse:min-h-11">{body}</button>
                          ) : (
                            <span className="flex items-start gap-2">{body}</span>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </div>
            {plan.note && (
              <p className="mx-2 mt-2 flex items-start gap-2 rounded-xs bg-wash-faint px-2.5 py-2 text-caption text-pretty @sm:ml-8.5">
                <GlobeIcon aria-hidden className="mt-px size-3.5 shrink-0 text-ink-3" />
                {plan.note}
              </p>
            )}
            <RunCardFooter className="pt-2 @sm:pl-8.5">
              {plan.cost && <p className="mr-auto text-ui font-normal text-muted-foreground tabular-nums @max-sm:basis-full">{off ? "No cost while it is off" : plan.cost}</p>}
              {onSave && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  data-edit=""
                  onClick={() => {
                    change(schedule)
                    setDraftOverlap(overlap)
                    show(true)
                  }}
                >
                  <PencilIcon aria-hidden data-icon="inline-start" />
                  Edit
                </Button>
              )}
              {onRunNow && (
                <Button type="button" variant="secondary" size="sm" disabled={running} onClick={onRunNow}>
                  <PlayIcon aria-hidden data-icon="inline-start" />
                  {running ? "Running" : status === "stopped" ? "Run once to test" : "Run now"}
                </Button>
              )}
            </RunCardFooter>
          </>
        )}
      </div>
    </RunCard>
  )
}

export { AgentSchedule, describeSchedule }
export type { AgentScheduleProps, Schedule, SchedulePlan, ScheduleRun, ScheduleOverlap, Weekday }
