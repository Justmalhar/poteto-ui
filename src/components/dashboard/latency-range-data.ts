import type { LatencyHour } from "@/components/dashboard/latency-range"

// Seeded so the server and the client agree; the afternoon peak pushes p95 past a 1.2 s target.
export const LATENCY_HOURS: LatencyHour[] = Array.from({ length: 24 }, (_, h) => {
  const load = 0.5 + 0.5 * Math.sin(((h - 8) / 24) * Math.PI * 2)
  const p50 = Math.round(420 + 260 * load + 40 * Math.sin(h * 2.1))
  const p95 = Math.round(p50 * (1.7 + 0.5 * load) + 90 * Math.cos(h * 1.3))
  return { label: `${String(h).padStart(2, "0")}:00`, p50, p95, p99: Math.round(p95 * (1.35 + 0.15 * Math.sin(h))) }
})
