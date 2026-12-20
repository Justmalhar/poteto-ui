import { ActivityIcon, BotIcon, BrainCircuitIcon, CoinsIcon, KeyRoundIcon, LayoutDashboardIcon, ScrollTextIcon, SettingsIcon } from "lucide-react"
import type { BreakdownRecord } from "@/components/dashboard/breakdown-chart"
import type { ChangeItem } from "@/components/dashboard/change-summary"
import type { RunStep, RunStepKind } from "@/components/dashboard/cost-waterfall"
import type { DashboardSidebarSection } from "@/components/dashboard/dashboard-sidebar"
import type { FilterFacet, FilterValue } from "@/components/dashboard/filter-bar"
import type { LatencyHour } from "@/components/dashboard/latency-range"
import type { MetricTab } from "@/components/dashboard/metric-tabs"
import type { ModelUsageItem } from "@/components/dashboard/model-usage"
import type { BudgetPoint } from "@/components/dashboard/token-budget"
import type { DateRange } from "@/components/ui/date-range-picker"

type ModelSpec = { model: string; provider: string; share: number; perMillion: number; p50: number }

const MODELS: ModelSpec[] = [
  { model: "Claude Sonnet 4.5", provider: "Anthropic", share: 0.17, perMillion: 6, p50: 780 },
  { model: "Claude Haiku 4.5", provider: "Anthropic", share: 0.23, perMillion: 1.6, p50: 380 },
  { model: "Claude Opus 4.1", provider: "Anthropic", share: 0.03, perMillion: 30, p50: 1480 },
  { model: "GPT-4.1", provider: "OpenAI", share: 0.1, perMillion: 4.5, p50: 820 },
  { model: "GPT-4.1 mini", provider: "OpenAI", share: 0.18, perMillion: 0.8, p50: 420 },
  { model: "Gemini 2.5 Pro", provider: "Google", share: 0.05, perMillion: 5, p50: 940 },
  { model: "Gemini 2.5 Flash", provider: "Google", share: 0.13, perMillion: 0.6, p50: 350 },
  { model: "Mistral Large", provider: "Mistral", share: 0.04, perMillion: 4, p50: 700 },
  { model: "Llama 3.3 70B", provider: "Meta", share: 0.07, perMillion: 0.7, p50: 520 },
]
const PROJECTS = [
  { name: "Support desk", share: 0.46, budget: 6_200_000 },
  { name: "Code review", share: 0.33, budget: 4_600_000 },
  { name: "Docs search", share: 0.21, budget: 2_800_000 },
]
const AGENTS = [
  { name: "Triage", share: 0.38 },
  { name: "Researcher", share: 0.34 },
  { name: "Writer", share: 0.28 },
]
const PROVIDERS = [...new Set(MODELS.map((m) => m.provider))]
const SPEC = new Map(MODELS.map((m) => [m.model, m]))

// The data ends on a fixed day so the page never reads the clock and prerenders the same on any date.
const TODAY = new Date(Date.UTC(2026, 11, 20))
const DAY_MS = 86_400_000
const SPAN = 90
const dayLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const DAY_LABELS = Array.from({ length: SPAN }, (_, i) => dayLabel.format(new Date(TODAY.getTime() - (SPAN - 1 - i) * DAY_MS)))
const dayIndex = (d: Date) => SPAN - 1 - Math.round((TODAY.getTime() - d.getTime()) / DAY_MS)

// A deterministic wobble in [1 - amp, 1 + amp) so every combination moves differently per day.
const wobble = (a: number, b: number, amp = 0.2) => 1 + amp * Math.sin(a * 12.9898 + b * 78.233)

type ModelRecord = BreakdownRecord & { day: number; provider: string }

const RECORDS: ModelRecord[] = Array.from({ length: SPAN }, (_, day) => {
  const weekday = (day + 3) % 7 >= 5 ? 0.62 : 1
  const trend = (0.78 + (0.3 * day) / SPAN) * wobble(day, 1, 0.09)
  return MODELS.flatMap((m, mi) =>
    PROJECTS.flatMap((p, pi) =>
      AGENTS.map((a, ai) => {
        const requests = Math.round(9_400 * m.share * p.share * a.share * weekday * trend * wobble(day + 1, mi * 9 + pi * 3 + ai))
        const tokens = Math.round(requests * (1_150 + mi * 90 + pi * 140) * wobble(day + 7, mi + pi, 0.1))
        return {
          day,
          period: DAY_LABELS[day],
          provider: m.provider,
          model: m.model,
          project: p.name,
          agent: a.name,
          requests,
          tokens,
          cost: (tokens / 1_000_000) * m.perMillion,
        }
      })
    )
  )
}).flat()

type RequestRow = {
  id: string
  day: number
  time: string
  model: string
  provider: string
  project: string
  agent: string
  tokens: number
  latency: number
  cost: number
  steps: RunStep[]
}

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const STEP_POOL: { label: string; kind: RunStepKind }[] = [
  { label: "System prompt", kind: "llm" },
  { label: "Retrieve context", kind: "tool" },
  { label: "Plan the answer", kind: "llm" },
  { label: "Web search", kind: "tool" },
  { label: "Researcher", kind: "agent" },
  { label: "Draft the answer", kind: "llm" },
  { label: "Run the code", kind: "tool" },
  { label: "Self check", kind: "llm" },
]
// Heavy models win the costliest list, so the draw leans on them.
const HEAVY = ["Claude Opus 4.1", "Claude Sonnet 4.5", "GPT-4.1", "Gemini 2.5 Pro", "Claude Sonnet 4.5", "Mistral Large", "Claude Opus 4.1", "GPT-4.1 mini", "Claude Haiku 4.5", "Gemini 2.5 Flash", "Llama 3.3 70B"]
const pad = (n: number) => String(n).padStart(2, "0")

const REQUESTS: RequestRow[] = (() => {
  const rand = seeded(42)
  return Array.from({ length: 300 }, (_, i) => {
    const spec = SPEC.get(HEAVY[Math.floor(rand() * HEAVY.length)])!
    const tokens = Math.round(60_000 + rand() * 340_000)
    const picks = STEP_POOL.filter((_, j) => j === 0 || j === 5 || rand() < 0.45)
    const weights = picks.map(() => 0.2 + rand())
    const sum = weights.reduce((a, b) => a + b, 0)
    const cost = (tokens / 1_000_000) * spec.perMillion * (1.6 + rand())
    const minutes = Math.floor(rand() * 24 * 60)
    return {
      id: `req_${(0x7a1f3 + i * 4099).toString(36)}`,
      day: Math.floor(rand() * SPAN),
      time: `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`,
      model: spec.model,
      provider: spec.provider,
      project: PROJECTS[Math.floor(rand() * PROJECTS.length)].name,
      agent: AGENTS[Math.floor(rand() * AGENTS.length)].name,
      tokens,
      latency: Math.round(spec.p50 * (3 + rand() * 9)),
      cost,
      steps: picks.map((s, j) => ({
        id: `s${j}`,
        label: s.label,
        kind: s.kind,
        cost: (cost * weights[j]) / sum,
        tokens: Math.round((tokens * weights[j]) / sum),
      })),
    }
  })
})()

const SECTIONS: DashboardSidebarSection[] = [
  {
    id: "monitor",
    items: [
      { id: "overview", label: "Overview", icon: LayoutDashboardIcon },
      { id: "runs", label: "Agent runs", icon: ActivityIcon, count: 128 },
      { id: "models", label: "Model analytics", icon: BrainCircuitIcon },
      { id: "agents", label: "Agents", icon: BotIcon, count: 12 },
      { id: "logs", label: "Logs", icon: ScrollTextIcon },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "billing", label: "Billing", icon: CoinsIcon },
      { id: "keys", label: "API keys", icon: KeyRoundIcon, count: 4 },
      { id: "settings", label: "Settings", icon: SettingsIcon },
    ],
  },
]

const LATENCY_TARGET = 1_200

type Filters = { range: DateRange; filter: FilterValue }

function matches(r: { provider: string; model: string; project: string; agent: string }, filter: FilterValue) {
  const f = filter.facets
  if (f.provider?.length && !f.provider.includes(r.provider)) return false
  if (f.model?.length && !f.model.includes(r.model)) return false
  if (f.project?.length && !f.project.includes(r.project)) return false
  const q = filter.query.trim().toLowerCase()
  return !q || [r.provider, r.model, r.project, r.agent].some((s) => s.toLowerCase().includes(q))
}

function span(range: DateRange) {
  const from = Math.max(0, dayIndex(range.from))
  const to = Math.min(SPAN - 1, dayIndex(range.to))
  const length = dayIndex(range.to) - dayIndex(range.from) + 1
  return { from, to, length, prevFrom: dayIndex(range.from) - length }
}

const sum = (rows: ModelRecord[], key: "requests" | "tokens" | "cost") => rows.reduce((s, r) => s + r[key], 0)

/** A model's p95 on one day, in milliseconds. Opus and Pro run slow and the afternoon of a busy week runs slower. */
const p95Of = (model: string, day: number) => SPEC.get(model)!.p50 * 2.05 * wobble(day + 3, model.length, 0.12)

function weightedP95(rows: ModelRecord[]) {
  const requests = sum(rows, "requests")
  return requests ? rows.reduce((s, r) => s + p95Of(r.model, r.day) * r.requests, 0) / requests : 0
}

function byDay(rows: ModelRecord[], from: number, to: number) {
  const days: ModelRecord[][] = Array.from({ length: Math.max(0, to - from + 1) }, () => [])
  for (const r of rows) if (r.day >= from && r.day <= to) days[r.day - from].push(r)
  return days
}

/** Every figure the page draws, recomputed from the seeded records for one range and filter. */
function selectModelAnalytics({ range, filter }: Filters) {
  const w = span(range)
  const scoped = RECORDS.filter((r) => matches(r, filter))
  const current = byDay(scoped, w.from, w.to)
  const previous = Array.from({ length: current.length }, (_, i) => {
    const day = w.prevFrom + (w.from - dayIndex(range.from)) + i
    return day >= 0 ? scoped.filter((r) => r.day === day) : null
  })
  const rows = current.flat()
  const prevRows = previous.flatMap((d) => d ?? [])
  const hasPrev = prevRows.length > 0

  const series = (fn: (d: ModelRecord[]) => number) => current.map(fn)
  const prevSeries = (fn: (d: ModelRecord[]) => number) => previous.map((d) => (d ? fn(d) : undefined))
  const delta = (now: number, before: number) => (hasPrev && before ? now / before - 1 : undefined)
  const totals = (r: ModelRecord[]) => ({
    requests: sum(r, "requests"),
    tokens: sum(r, "tokens"),
    cost: sum(r, "cost"),
    p95: weightedP95(r),
  })
  const now = totals(rows)
  const before = totals(prevRows)

  const metricOf = (
    id: string,
    label: string,
    format: MetricTab["format"],
    fn: (d: ModelRecord[]) => number,
    value: number,
    prior: number,
    lowerIsBetter?: boolean
  ): MetricTab => {
    const cur = series(fn)
    const prev = prevSeries(fn)
    return {
      id,
      label,
      format,
      value,
      delta: delta(value, prior),
      lowerIsBetter,
      points: cur.map((value, i) => ({ label: DAY_LABELS[w.from + i], value, previous: prev[i] })),
    }
  }

  const metrics: MetricTab[] = [
    metricOf("requests", "Requests", "compact", (d) => sum(d, "requests"), now.requests, before.requests),
    metricOf("tokens", "Tokens", "compact", (d) => sum(d, "tokens"), now.tokens, before.tokens),
    metricOf("spend", "Spend", "currency", (d) => sum(d, "cost"), now.cost, before.cost, true),
    metricOf("latency", "p95 latency", "duration", (d) => Math.round(weightedP95(d)), now.p95, before.p95, true),
  ]

  const usage = new Map<string, ModelUsageItem>()
  for (const r of rows) {
    const u = usage.get(r.model) ?? { provider: r.provider, model: r.model, tokens: 0, cost: 0, requests: 0 }
    u.tokens += r.tokens
    u.cost += r.cost
    u.requests += r.requests
    usage.set(r.model, u)
  }

  const lastDay = current.at(-1) ?? []
  const lastP95 = weightedP95(lastDay)
  const lastP50 = lastP95 / 2.05
  const latency: LatencyHour[] = lastDay.length
    ? Array.from({ length: 24 }, (_, h) => {
        const load = 0.5 + 0.5 * Math.sin(((h - 8) / 24) * Math.PI * 2)
        const p50 = Math.round(lastP50 * (0.78 + 0.36 * load) * wobble(h, w.to, 0.05))
        const p95 = Math.round(lastP95 * (0.74 + 0.42 * load) * wobble(h + 5, w.to, 0.06))
        return { label: `${pad(h)}:00`, p50, p95, p99: Math.round(p95 * 1.42) }
      })
    : []

  const picked = filter.facets.project?.length ? PROJECTS.filter((p) => filter.facets.project!.includes(p.name)) : PROJECTS
  const budget: BudgetPoint[] = current.map((d, i) => ({ label: DAY_LABELS[w.from + i], value: sum(d, "tokens") }))
  const budgetLimit = picked.reduce((s, p) => s + p.budget, 0)

  const perRequest = (t: ReturnType<typeof totals>) => (t.requests ? (t.cost / t.requests) * 1_000 : 0)
  const perMillion = (t: ReturnType<typeof totals>) => (t.tokens ? (t.cost / t.tokens) * 1_000_000 : 0)
  const changes: ChangeItem[] = [
    { id: "spend", label: "Spend", value: now.cost, format: "currency", delta: delta(now.cost, before.cost) ?? 0, lowerIsBetter: true, series: series((d) => sum(d, "cost")) },
    { id: "requests", label: "Requests", value: now.requests, format: "compact", delta: delta(now.requests, before.requests) ?? 0, series: series((d) => sum(d, "requests")) },
    {
      id: "per-request",
      label: "Cost per 1K requests",
      value: perRequest(now),
      format: "currency",
      delta: delta(perRequest(now), perRequest(before)) ?? 0,
      lowerIsBetter: true,
      series: series((d) => perRequest(totals(d))),
    },
    {
      id: "per-million",
      label: "Blended price per 1M tokens",
      value: perMillion(now),
      format: "currency",
      delta: delta(perMillion(now), perMillion(before)) ?? 0,
      lowerIsBetter: true,
      series: series((d) => perMillion(totals(d))),
    },
    { id: "p95", label: "p95 latency", value: now.p95, format: "duration", delta: delta(now.p95, before.p95) ?? 0, lowerIsBetter: true, series: series(weightedP95) },
  ]

  const requests = REQUESTS.filter((r) => r.day >= w.from && r.day <= w.to && matches(r, filter)).map((r) => ({
    ...r,
    started: `${DAY_LABELS[r.day]}, ${r.time}`,
  }))

  return {
    empty: rows.length === 0,
    metrics,
    usage: [...usage.values()],
    latency,
    latestDay: DAY_LABELS[w.to],
    budget,
    budgetLimit,
    changes,
    breakdown: rows as BreakdownRecord[],
    requests,
    hasPrev,
  }
}

/** Facet options with request counts for the chosen range, so the popovers show where the volume is. */
function facetsFor(range: DateRange): FilterFacet[] {
  const w = span(range)
  const counts: Record<string, number> = {}
  for (const r of RECORDS) {
    if (r.day < w.from || r.day > w.to) continue
    for (const k of [r.provider, r.model, r.project]) counts[k] = (counts[k] ?? 0) + r.requests
  }
  const opts = (values: string[]) => values.map((v) => ({ value: v, label: v, count: counts[v] ?? 0 }))
  return [
    { id: "provider", label: "Provider", options: opts(PROVIDERS) },
    { id: "model", label: "Model", options: opts(MODELS.map((m) => m.model)) },
    { id: "project", label: "Project", options: opts(PROJECTS.map((p) => p.name)) },
  ]
}

const DEFAULT_RANGE: DateRange = { from: new Date(TODAY.getTime() - 6 * DAY_MS), to: TODAY }

export { DEFAULT_RANGE, LATENCY_TARGET, SECTIONS as MODEL_ANALYTICS_SECTIONS, TODAY as MODEL_ANALYTICS_TODAY, facetsFor, selectModelAnalytics }
export type { RequestRow }
export type ModelAnalyticsRequest = ReturnType<typeof selectModelAnalytics>["requests"][number]
