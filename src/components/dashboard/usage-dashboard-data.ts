type DashboardRange = "24h" | "7d" | "30d"
const RANGES: DashboardRange[] = ["24h", "7d", "30d"]

/** Small deterministic PRNG so sample series look organic but render the same on server and client. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const MONTHS = ["Nov", "Dec"] as const
const NOV_DAYS = 30
/** The sample data ends on Dec 20, written as a fixed string so the first render never reads the clock. */
const LAST_DAY = 20

function dayLabel(daysBack: number) {
  const d = LAST_DAY - daysBack
  return d > 0 ? `${MONTHS[1]} ${d}` : `${MONTHS[0]} ${NOV_DAYS + d}`
}

function rangeLabels(range: DashboardRange) {
  if (range === "24h") return Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`)
  const days = range === "7d" ? 7 : 30
  return Array.from({ length: days }, (_, i) => dayLabel(days - 1 - i))
}

const MODELS = [
  { key: "large", label: "poteto-large", price: 12, share: 0.42 },
  { key: "fast", label: "poteto-fast", price: 1.2, share: 0.31 },
  { key: "reason", label: "poteto-reason", price: 30, share: 0.12 },
  { key: "embed", label: "poteto-embed", price: 0.1, share: 0.15 },
] as const

type ModelKey = (typeof MODELS)[number]["key"]
type TokenPoint = { label: string } & Record<ModelKey, number>

const BASE_PER_POINT: Record<DashboardRange, number> = { "24h": 1.1e6, "7d": 26e6, "30d": 24e6 }
const SEEDS: Record<DashboardRange, number> = { "24h": 11, "7d": 23, "30d": 37 }

function tokenSeries(range: DashboardRange): TokenPoint[] {
  const rand = seeded(SEEDS[range])
  const labels = rangeLabels(range)
  return labels.map((label, i) => {
    // Hourly traffic follows a working day curve; daily traffic grows slowly with a weekend dip.
    const shape =
      range === "24h"
        ? 0.35 + 0.65 * Math.max(0, Math.sin(((i - 6) / 24) * Math.PI * 2 * 0.75))
        : (1 + i / labels.length / 2) * ((labels.length - 1 - i) % 7 >= 5 ? 0.62 : 1)
    const point = { label } as TokenPoint
    for (const m of MODELS) point[m.key] = Math.round(BASE_PER_POINT[range] * m.share * shape * (0.85 + rand() * 0.3))
    return point
  })
}

const LATENCY: Record<DashboardRange, number> = { "24h": 1840, "7d": 1920, "30d": 2010 }
const DELTAS: Record<DashboardRange, { tokens: number; spend: number; requests: number; latency: number }> = {
  "24h": { tokens: 0.084, spend: 0.061, requests: 0.112, latency: -0.043 },
  "7d": { tokens: 0.153, spend: 0.129, requests: 0.097, latency: 0.021 },
  "30d": { tokens: 0.318, spend: 0.274, requests: 0.246, latency: -0.088 },
}

function usageFor(range: DashboardRange) {
  const series = tokenSeries(range)
  const byModel = MODELS.map((m) => {
    const tokens = series.reduce((sum, p) => sum + p[m.key], 0)
    return { key: m.key, model: m.label, tokens, spend: (tokens / 1e6) * m.price, fill: `var(--color-${m.key})` }
  })
  const tokens = byModel.reduce((s, m) => s + m.tokens, 0)
  const spend = byModel.reduce((s, m) => s + m.spend, 0)
  return {
    series,
    byModel,
    kpis: { tokens, spend, requests: Math.round(tokens / 1460), latency: LATENCY[range] },
    deltas: DELTAS[range],
    projects: projectsFor(range, tokens, spend),
  }
}

const PROJECTS = [
  { name: "support-copilot", env: "Production", share: 0.38 },
  { name: "docs-search", env: "Production", share: 0.24 },
  { name: "sales-email-drafts", env: "Production", share: 0.16 },
  { name: "eval-harness", env: "Staging", share: 0.12 },
  { name: "invoice-extractor", env: "Production", share: 0.07 },
  { name: "playground", env: "Development", share: 0.03 },
]

function projectsFor(range: DashboardRange, tokens: number, spend: number) {
  const rand = seeded(SEEDS[range] + 5)
  return PROJECTS.map((p) => {
    const share = p.share * (0.9 + rand() * 0.2)
    return { ...p, share, tokens: Math.round(tokens * share), spend: spend * share, requests: Math.round((tokens * share) / 1460) }
  })
}

type ApiKey = { id: string; name: string; masked: string; created: string; lastUsed: string; owner: string }

const API_KEYS: ApiKey[] = [
  { id: "k1", name: "production-backend", masked: "sk-pt-****a91f", created: "Aug 2, 2026", lastUsed: "2 minutes ago", owner: "Priya Raman" },
  { id: "k2", name: "docs-search-worker", masked: "sk-pt-****7c20", created: "Sep 18, 2026", lastUsed: "14 minutes ago", owner: "Diego Alvarez" },
  { id: "k3", name: "eval-ci", masked: "sk-pt-****e4b8", created: "Oct 30, 2026", lastUsed: "Yesterday", owner: "Sam Okafor" },
  { id: "k4", name: "local-dev-sam", masked: "sk-pt-****19d3", created: "Nov 11, 2026", lastUsed: "Dec 3, 2026", owner: "Sam Okafor" },
]

const RATE_LIMITS = [
  { label: "Requests per minute", used: 3120, limit: 5000, unit: "" },
  { label: "Tokens per minute", used: 1.62e6, limit: 2e6, unit: "" },
  { label: "Monthly spend cap", used: 6420, limit: 10000, unit: "$" },
]

export { MODELS, API_KEYS, RATE_LIMITS, RANGES, usageFor, rangeLabels, dayLabel, seeded }
export type { DashboardRange, ModelKey, TokenPoint, ApiKey }
