import type { TrendPoint } from "@/components/dashboard/trend-chart"

const DAYS = ["Dec 1", "Dec 2", "Dec 3", "Dec 4", "Dec 5", "Dec 6", "Dec 7", "Dec 8", "Dec 9", "Dec 10", "Dec 11", "Dec 12", "Dec 13", "Dec 14"]

// Seeded waves so the server and the client draw the same series.
const wave = (i: number, base: number, swing: number, phase: number) =>
  Math.round(base + swing * Math.sin(i * 0.9 + phase) + swing * 0.4 * Math.cos(i * 2.3 + phase * 2) + i * base * 0.012)

export const REQUESTS: TrendPoint[] = DAYS.map((label, i) => ({
  label,
  value: wave(i, 18400, 4200, 0.4),
  previous: wave(i, 15800, 3600, 1.1),
}))

export const SPEND: TrendPoint[] = DAYS.map((label, i) => ({
  label,
  value: wave(i, 412, 96, 2.2),
  previous: wave(i, 368, 80, 0.3),
}))

export const LATENCY: TrendPoint[] = Array.from({ length: 24 }, (_, h) => ({
  label: `${String(h).padStart(2, "0")}:00`,
  value: wave(h, 840, 180, 1.7),
}))

const MODELS = [
  { key: "sonnet", label: "Claude Sonnet", base: 10400, swing: 1900, phase: 0.4 },
  { key: "haiku", label: "Claude Haiku", base: 6100, swing: 1200, phase: 1.6 },
  { key: "mini", label: "GPT mini", base: 3200, swing: 700, phase: 2.9 },
]
export const MODEL_SERIES = MODELS.map(({ key, label }) => ({ key, label }))

// Sixty days to today. Haiku takes over part of the traffic when routing changes, and today has only counted its first hours.
export const BY_MODEL: TrendPoint[] = Array.from({ length: 60 }, (_, i) => {
  const date = new Date(Date.UTC(2026, 9, 16 + i))
  const today = i === 59 ? 0.41 : 1
  const weekend = date.getUTCDay() % 6 === 0 ? 0.62 : 1
  const values = Object.fromEntries(
    MODELS.map(({ key, base, swing, phase }) => {
      const routed = i < 47 ? 1 : key === "sonnet" ? 0.68 : key === "haiku" ? 1.75 : 1
      return [key, Math.round((base + swing * Math.sin(i * 0.7 + phase) + i * base * 0.004) * weekend * today * routed)]
    })
  )
  return {
    label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    value: Object.values(values).reduce((a, b) => a + b, 0),
    values,
  }
}).map((point, i, points) => ({ ...point, previous: Math.round(points[Math.max(0, i - 7)].value * 0.94) }))

export const MODEL_EVENTS = [
  { at: "Dec 2", title: "Routing sends short questions to Haiku" },
  { at: "Dec 7", title: "Support prompt v12" },
  { at: "Dec 7", title: "Refund tool added" },
  { at: "Dec 8", title: "Rate limit raised to 900 a minute" },
]

const SCORES = { sonnet: 0.912, haiku: 0.861, mini: 0.848 }
export const QUALITY: TrendPoint[] = DAYS.map((label, i) => {
  const values = Object.fromEntries(
    Object.entries(SCORES).map(([key, base], k) => [key, base + 0.011 * Math.sin(i * 0.8 + k * 2) + (key === "mini" ? i * 0.0011 : 0)])
  )
  return { label, value: Object.values(values).reduce((a, b) => a + b, 0) / 3, values }
})
