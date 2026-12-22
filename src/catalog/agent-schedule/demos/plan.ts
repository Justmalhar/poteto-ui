import type { Schedule, SchedulePlan, Weekday } from "@/components/ai/agent-schedule"

const NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAY = 86_400_000
// The demos live on Wednesday 14 October 2026, 11:20. Your server uses the real clock and the real time zone.
const NOW = Date.UTC(2026, 9, 14, 11, 20)
const CLOCKS = Date.UTC(2026, 9, 25)

const pad = (n: number) => String(n).padStart(2, "0")

function say(at: number) {
  const date = new Date(at)
  const days = Math.floor(at / DAY) - Math.floor(NOW / DAY)
  const day = days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${NAMES[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
  return `${day}, ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`
}

/** Stands in for your server: the next three runs and the price of a month. */
export function planOf(schedule: Schedule, price: number): SchedulePlan {
  const found: number[] = []
  let perMonth = 730 / (schedule.repeat === "hourly" ? schedule.every : 24)
  if (schedule.repeat === "hourly") {
    const step = schedule.every * 3_600_000
    for (let at = Math.ceil(NOW / step) * step; found.length < 3; at += step) found.push(at)
  } else {
    const [hours, minutes] = schedule.time.split(":").map(Number)
    const midnight = Math.floor(NOW / DAY) * DAY
    if (schedule.repeat === "weekly") perMonth = schedule.days.length * 4.35
    if (schedule.repeat === "monthly") perMonth = 1
    for (let day = 0; day < 130 && found.length < 3; day++) {
      const date = new Date(midnight + day * DAY)
      const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()
      const fits =
        schedule.repeat === "daily" ||
        (schedule.repeat === "weekly" && schedule.days.includes(NAMES[date.getUTCDay()].toLowerCase() as Weekday)) ||
        (schedule.repeat === "monthly" && date.getUTCDate() === Math.min(schedule.day, last))
      const at = midnight + day * DAY + (hours * 60 + minutes) * 60_000
      if (fits && at > NOW) found.push(at)
    }
  }
  return {
    next: found.map(say),
    cost: `About $${(perMonth * price).toFixed(2)} a month`,
    note: schedule.repeat !== "hourly" && found[0] < CLOCKS && found[2] >= CLOCKS ? "The clocks go back on Sunday 25 October. It still runs at the time you set." : undefined,
    error: schedule.repeat === "hourly" && schedule.every === 1 ? "Your plan allows one run every 2 hours." : undefined,
  }
}
