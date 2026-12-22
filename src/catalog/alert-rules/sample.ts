import * as React from "react"
import type { AlertMetric, AlertPerson, AlertRule, AlertSnooze } from "@/components/dashboard/alert-rules"

export const ZONE = "Europe/Lisbon"
const HOURS = 30 * 24
// One value an hour for 30 days, up to Wednesday 14 October 2026, 14:00 in Lisbon.
const START = Date.UTC(2026, 9, 14, 13) - (HOURS - 1) * 3_600_000

// Repeatable noise, so the server and the browser draw the same line.
const noise = (i: number, seed: number) => {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453
  return x - Math.floor(x)
}
// 0 at night, 1 in the early afternoon, and quieter on weekends.
const busy = (i: number) => {
  const at = new Date(START + i * 3_600_000 + 3_600_000)
  const day = Math.max(0, Math.sin(((at.getUTCHours() - 6) / 16) * Math.PI)) * (at.getUTCHours() >= 6 && at.getUTCHours() <= 22 ? 1 : 0)
  return day * (at.getUTCDay() === 0 || at.getUTCDay() === 6 ? 0.45 : 1)
}
// Something went wrong for a while: hours before the end, how long, how much.
const bump = (i: number, bumps: [number, number, number][]) => bumps.reduce((sum, [back, length, size]) => sum + (i >= HOURS - back && i < HOURS - back + length ? size * (0.8 + 0.4 * noise(i, 9)) : 0), 0)
const series = (value: (i: number) => number, digits = 2) => Array.from({ length: HOURS }, (_, i) => Number(value(i).toFixed(digits)))

const hourly = { start: START, stepMinutes: 60 }
const dollars = { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const

export const METRICS: AlertMetric[] = [
  { ...hourly, id: "spend", label: "Spend", subject: "spend", unit: " an hour", format: dollars, values: series((i) => 8 + busy(i) * 22 + noise(i, 1) * 6 + bump(i, [[4, 4, 32], [290, 5, 34], [530, 3, 38]])) },
  { ...hourly, id: "errors", label: "Failed tool calls", subject: "the share of failed tool calls", format: { style: "percent", maximumFractionDigits: 1 }, values: series((i) => 0.006 + busy(i) * 0.008 + noise(i, 2) ** 9 * 0.018 + bump(i, [[402, 6, 0.045], [130, 3, 0.034]]), 4) },
  { ...hourly, id: "first", label: "Time to first word", subject: "time to first word", unit: " s", format: { maximumFractionDigits: 1 }, values: series((i) => 0.9 + busy(i) * 1.1 + noise(i, 3) * 0.5 + bump(i, [[210, 5, 3.1], [604, 4, 2.7]])) },
  { ...hourly, id: "good", label: "Good ratings", subject: "the share of good ratings", format: { style: "percent", maximumFractionDigits: 0 }, values: series((i) => 0.93 - noise(i, 4) * 0.05 - bump(i, [[26, 9, 0.14], [470, 8, 0.17]]), 4) },
  { ...hourly, id: "wait", label: "Wait for a person", subject: "the wait for a person", unit: " min", format: { maximumFractionDigits: 0 }, values: series((i) => 2 + busy(i) * 5 + noise(i, 5) * 2 + bump(i, [[340, 4, 9]])).map((value, i) => (i >= HOURS - 6 ? null : value)) },
]

export const PEOPLE: AlertPerson[] = [
  { id: "ines", name: "Ines Duarte" },
  { id: "tom", name: "Tom Okafor" },
  { id: "ops", name: "#agent-ops" },
  { id: "support", name: "#support" },
]

const NIGHT = { from: "22:00", to: "08:00" }

export const RULES: AlertRule[] = [
  { id: "spend", metric: "spend", direction: "above", threshold: 45, minutes: 120, notify: ["ines", "ops"] },
  { id: "errors", metric: "errors", direction: "above", threshold: 0.022, minutes: 0, notify: ["ops"], quiet: NIGHT },
  { id: "first", metric: "first", direction: "above", threshold: 4, minutes: 180, notify: ["ops"] },
  { id: "good", metric: "good", direction: "below", threshold: 0.8, minutes: 360, notify: ["tom", "support"], quiet: NIGHT, snoozedUntil: "tomorrow, 08:00" },
  { id: "wait", metric: "wait", direction: "above", threshold: 10, minutes: 120, notify: ["support"] },
  { id: "spend-night", metric: "spend", direction: "above", threshold: 60, minutes: 60, notify: ["ines"], enabled: false },
]

const UNTIL: Record<AlertSnooze, string> = { "1h": "15:20", "4h": "18:20", tomorrow: "tomorrow, 08:00" }

/** Stands in for your backend. */
export function useRules(initial: AlertRule[]) {
  const [rules, setRules] = React.useState(initial)
  const made = React.useRef(0)
  const patch = (id: string, change: Partial<AlertRule>) => setRules((all) => all.map((rule) => (rule.id === id ? { ...rule, ...change } : rule)))
  return {
    rules,
    metrics: METRICS,
    people: PEOPLE,
    timeZone: ZONE,
    onSave: (rule: AlertRule) => setRules((all) => (all.some((one) => one.id === rule.id) ? all.map((one) => (one.id === rule.id ? rule : one)) : [rule, ...all])),
    createRule: (): AlertRule => ({ id: `new-${++made.current}`, metric: "first", direction: "above", threshold: 3, minutes: 60, notify: ["ops"], quiet: NIGHT }),
    onDelete: (id: string) => setRules((all) => all.filter((rule) => rule.id !== id)),
    onEnabledChange: (id: string, enabled: boolean) => patch(id, { enabled }),
    onSnooze: (id: string, length: AlertSnooze | null) => patch(id, { snoozedUntil: length ? UNTIL[length] : undefined }),
  }
}
