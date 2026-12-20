import { wave } from "@/components/dashboard/stat-card-data"
import type { MetricTab } from "@/components/dashboard/metric-tabs"

const DAYS = Array.from({ length: 14 }, (_, i) => `Dec ${i + 1}`)

function points(current: number[], previous: number[]) {
  return DAYS.map((label, i) => ({ label, value: current[i], previous: previous[i] }))
}

function sum(values: number[]) {
  return values.reduce((a, b) => a + b, 0)
}

const requests = wave(14, 13_000, 2_200, 3, 220).map(Math.round)
const requestsPrev = wave(14, 12_400, 1_900, 9, 80).map(Math.round)
const tokens = wave(14, 3_400_000, 600_000, 1, 45_000).map(Math.round)
const tokensPrev = wave(14, 3_100_000, 520_000, 6, 10_000).map(Math.round)
const spend = wave(14, 92, 16, 2, 1.4)
const spendPrev = wave(14, 84, 12, 5, 0.6)
const latency = wave(14, 920, 110, 4, -8).map(Math.round)
const latencyPrev = wave(14, 960, 90, 8, 2).map(Math.round)
const avg = (values: number[]) => sum(values) / values.length

const METRIC_TABS_SAMPLE: MetricTab[] = [
  { id: "requests", label: "Requests", format: "compact", value: sum(requests), delta: sum(requests) / sum(requestsPrev) - 1, points: points(requests, requestsPrev) },
  { id: "tokens", label: "Tokens", format: "compact", value: sum(tokens), delta: sum(tokens) / sum(tokensPrev) - 1, points: points(tokens, tokensPrev) },
  { id: "spend", label: "Spend", format: "currency", value: sum(spend), delta: sum(spend) / sum(spendPrev) - 1, lowerIsBetter: true, points: points(spend, spendPrev) },
  { id: "latency", label: "p95 latency", format: "duration", value: avg(latency), delta: avg(latency) / avg(latencyPrev) - 1, lowerIsBetter: true, points: points(latency, latencyPrev) },
]

export { METRIC_TABS_SAMPLE }
