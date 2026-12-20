/** A deterministic wavy series, so sample charts render the same on the server and the client. */
function wave(length: number, base: number, swing: number, seed = 1, drift = 0) {
  return Array.from({ length }, (_, i) => {
    const t = i + seed * 7
    const v = base + drift * i + swing * (Math.sin(t * 0.9) * 0.6 + Math.sin(t * 2.3 + seed) * 0.3 + Math.cos(t * 0.37) * 0.4)
    return Math.max(0, Math.round(v * 100) / 100)
  })
}

const STAT_SAMPLE = [
  { label: "Tokens", value: 48_200_000, format: "compact", delta: 0.124, series: wave(14, 3_200_000, 500_000, 1, 40_000) },
  { label: "Spend", value: 1284.5, format: "currency", delta: 0.082, lowerIsBetter: true, series: wave(14, 88, 14, 2, 1.2) },
  { label: "Requests", value: 182_400, format: "compact", delta: -0.031, series: wave(14, 13_000, 1_800, 3) },
  { label: "p95 latency", value: 842, format: "duration", delta: -0.064, lowerIsBetter: true, series: wave(14, 900, 90, 4, -6) },
] as const

export { wave, STAT_SAMPLE }
