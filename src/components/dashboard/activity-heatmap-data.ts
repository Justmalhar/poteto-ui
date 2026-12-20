import type { DayCount, HourCount } from "@/components/dashboard/activity-heatmap"

const END = Date.UTC(2026, 11, 19)
const DAY = 86_400_000

// 26 full weeks ending on a fixed Saturday, seeded so the server and the client agree.
export const DAILY_RUNS: DayCount[] = Array.from({ length: 182 }, (_, i) => {
  const t = END - (181 - i) * DAY
  const weekday = new Date(t).getUTCDay()
  const weekend = weekday === 0 || weekday === 6
  const wave = Math.sin(i * 0.37) + Math.sin(i * 1.91 + 1) * 0.6 + i / 120
  const count = Math.max(0, Math.round((weekend ? 3 : 14) * (1 + wave * 0.7)))
  return { date: new Date(t).toISOString().slice(0, 10), count: (i * 7) % 23 === 0 ? 0 : count }
})

export const HOURLY_RUNS: HourCount[] = Array.from({ length: 7 * 24 }, (_, i) => {
  const day = Math.floor(i / 24)
  const hour = i % 24
  const work = day > 0 && day < 6 ? 1 : 0.25
  const curve = Math.max(0, Math.sin(((hour - 7) / 13) * Math.PI))
  return { day, hour, count: Math.round(work * curve * (34 + 10 * Math.sin(i * 0.77))) }
})
