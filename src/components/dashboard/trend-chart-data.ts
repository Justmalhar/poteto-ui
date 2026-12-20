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
