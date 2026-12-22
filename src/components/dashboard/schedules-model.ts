import type { Schedule, ScheduleOverlap, SchedulePlan, ScheduleRun, Weekday } from "@/components/ai/agent-schedule"

type JobRun = {
  id: string
  /** Epoch milliseconds. */
  at: number
  status: ScheduleRun["status"]
  /** Minutes it took. */
  minutes?: number
  /** What came of it, or why it was skipped or failed. */
  note?: string
}

type ScheduleJob = {
  id: string
  title: string
  agent: string
  schedule: Schedule
  /** IANA name of the clock the schedule follows, such as "Europe/Lisbon". */
  timeZone: string
  overlap?: ScheduleOverlap
  status?: "active" | "paused" | "stopped"
  /** Why it paused itself. Shown while the status is stopped. */
  reason?: string
  /** Newest first. */
  runs?: JobRun[]
  /** Times nothing started, because your own service was down. */
  missed?: number[]
  /** Dollars for one run, for the monthly estimate. */
  costPerRun?: number
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

const formats = new Map<string, Intl.DateTimeFormat>()
const offsets = new Map<string, number>()

/** How far a time zone is ahead of UTC at one moment, in milliseconds. */
function offsetAt(at: number, timeZone: string) {
  // Clocks only change on a quarter hour, so one answer serves the whole quarter. A long list asks thousands of times.
  const quarter = Math.floor(at / (15 * MINUTE)) * 15 * MINUTE
  const key = `${timeZone} ${quarter}`
  const known = offsets.get(key)
  if (known !== undefined) return known
  let format = formats.get(timeZone)
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })
    formats.set(timeZone, format)
  }
  const part = Object.fromEntries(format.formatToParts(quarter).map((p) => [p.type, Number(p.value)]))
  const offset = Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute) - quarter
  offsets.set(key, offset)
  return offset
}

/** The same moment as a date whose UTC fields read like the wall clock of the zone. */
const wall = (at: number, timeZone: string) => new Date(at + offsetAt(at, timeZone))

/**
 * The moment a wall clock shows a time. A time the clocks jump over moves forward by the jump, so 02:30 runs at 03:30.
 * A time that happens twice means the first one, so nothing runs twice.
 */
function momentOf(clock: number, timeZone: string) {
  const before = offsetAt(clock - DAY, timeZone)
  const after = offsetAt(clock + DAY, timeZone)
  const first = clock - before
  if (before === after || offsetAt(first, timeZone) === before) return first
  const second = clock - after
  return offsetAt(second, timeZone) === after ? second : first
}

/**
 * The moments a schedule runs after a time, oldest first. A 31st falls on the last day of a shorter month.
 * The search ends after 400 days, so a schedule that can never run gives an empty list.
 */
function nextRuns(schedule: Schedule, { after, timeZone, count = 5, until = after + 400 * DAY }: { after: number; timeZone: string; count?: number; until?: number }) {
  const found: number[] = []
  if (schedule.repeat === "hourly") {
    const sinceHour = (((after + offsetAt(after, timeZone)) % HOUR) + HOUR) % HOUR
    let last = -1
    for (let at = after - sinceHour + HOUR; found.length < count && at <= until; at += HOUR) {
      const hour = wall(at, timeZone).getUTCHours()
      // The hour that repeats when clocks go back counts once, unless the job runs every hour anyway.
      if (hour % schedule.every === 0 && (schedule.every === 1 || hour !== last)) found.push(at)
      last = hour
    }
    return found
  }
  const [hours, minutes] = schedule.time.split(":").map(Number)
  if (!Number.isFinite(hours) || !Number.isFinite(minutes) || (schedule.repeat === "weekly" && !schedule.days.length)) return found
  const today = wall(after, timeZone)
  for (let i = 0; found.length < count; i++) {
    const midnight = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + i)
    if (midnight - 2 * DAY > until) break
    const date = new Date(midnight)
    if (schedule.repeat === "weekly" && !schedule.days.includes(NAMES[date.getUTCDay()].toLowerCase() as Weekday)) continue
    if (schedule.repeat === "monthly") {
      const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
      if (date.getUTCDate() !== Math.min(schedule.day, lastDay)) continue
    }
    const at = momentOf(midnight + hours * HOUR + minutes * MINUTE, timeZone)
    if (at > after && at <= until) found.push(at)
  }
  return found
}

const pad = (n: number) => String(n).padStart(2, "0")
const clockOf = (at: number, timeZone: string) => {
  const date = wall(at, timeZone)
  return `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`
}
const dayNumber = (at: number, timeZone: string) => Math.floor((at + offsetAt(at, timeZone)) / DAY)

type Say = { now: number; timeZone: string; formatTime?: (time: string) => string }

/** Such as "Today, 17:00" or "Mon 26 Oct, 09:00", on the reader's clock. */
function sayWhen(at: number, { now, timeZone, formatTime = (time) => time }: Say) {
  const date = wall(at, timeZone)
  const days = dayNumber(at, timeZone) - dayNumber(now, timeZone)
  const day = days === 0 ? "Today" : days === 1 ? "Tomorrow" : days === -1 ? "Yesterday" : `${NAMES[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
  return `${day}, ${formatTime(clockOf(at, timeZone))}`
}

/** Such as "in 40 min". */
function sayWait(at: number, now: number) {
  const minutes = Math.max(0, Math.ceil((at - now) / MINUTE))
  if (minutes < 1) return "now"
  if (minutes < 60) return `in ${minutes} min`
  if (minutes < 48 * 60) return `in ${Math.floor(minutes / 60)} h${minutes < 600 && minutes % 60 ? ` ${minutes % 60} min` : ""}`
  return `in ${Math.round(minutes / 1440)} days`
}

/** "America/New_York" as people say it, "New York time". */
const zoneName = (timeZone: string) => (timeZone === "UTC" ? "UTC" : `${timeZone.split("/").at(-1)!.replaceAll("_", " ")} time`)

/** The first clock change between two moments, or undefined. */
function clockChange(from: number, to: number, timeZone: string) {
  for (let at = from; at < to; at += DAY) {
    const end = Math.min(at + DAY, to)
    if (offsetAt(at, timeZone) === offsetAt(end, timeZone)) continue
    let low = at
    let high = end
    while (high - low > MINUTE) {
      const middle = (low + high) / 2
      if (offsetAt(middle, timeZone) === offsetAt(at, timeZone)) low = middle
      else high = middle
    }
    const date = wall(low, timeZone)
    return { at: high, forward: offsetAt(end, timeZone) > offsetAt(at, timeZone), day: `${LONG[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}` }
  }
}

function runsPerMonth(schedule: Schedule) {
  if (schedule.repeat === "hourly") return 730 / schedule.every
  if (schedule.repeat === "daily") return 365 / 12
  return schedule.repeat === "weekly" ? (schedule.days.length * 365) / 84 : 1
}

/** Everything the schedule card says about one schedule, in the reader's words. */
function planOf(job: Pick<ScheduleJob, "schedule" | "timeZone" | "costPerRun">, say: Say): SchedulePlan {
  const next = nextRuns(job.schedule, { after: say.now, timeZone: job.timeZone })
  const change = next.length && job.schedule.repeat !== "hourly" ? clockChange(say.now, next.at(-1)!, job.timeZone) : undefined
  const away = job.timeZone !== say.timeZone
  // Two places change their clocks on different days, so a fixed time over there moves for the reader.
  const drifts = away && job.schedule.repeat !== "hourly" && new Set(next.map((at) => clockOf(at, say.timeZone))).size > 1
  const notes = [
    away && `Run times are on your clock, ${zoneName(say.timeZone)}.`,
    drifts && "Clocks change on different days in the two places, so your time shifts for a while.",
    !drifts && change && `Clocks go ${change.forward ? "forward" : "back"} on ${change.day}${away ? " there" : ""}. It still runs at the time you set.`,
  ].filter(Boolean)
  return {
    next: next.map((at) => sayWhen(at, say)),
    cost: job.costPerRun ? `About $${(runsPerMonth(job.schedule) * job.costPerRun).toFixed(2)} a month` : undefined,
    note: notes.join(" ") || undefined,
  }
}

export { clockChange, clockOf, momentOf, nextRuns, offsetAt, planOf, sayWait, sayWhen, wall, zoneName, DAY, HOUR, MINUTE }
export type { JobRun, Say, ScheduleJob }
