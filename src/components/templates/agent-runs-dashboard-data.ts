import { seeded, type DashboardRange } from "@/components/templates/usage-dashboard-shell"
import { dayLabel, rangeLabels } from "@/components/templates/usage-dashboard-data"

type RunStatus = "succeeded" | "failed" | "running"
type StepKind = "llm" | "tool" | "retrieval"

type RunStep = {
  name: string
  kind: StepKind
  /** Seconds from run start. */
  start: number
  duration: number
  tokens?: number
  args?: unknown
  result?: unknown
  error?: string
}

type AgentRun = {
  id: string
  agent: string
  trigger: string
  status: RunStatus
  duration: number
  tokens: number
  cost: number
  started: string
  daysBack: number
  steps: RunStep[]
  error?: string
}

type StepTemplate = Omit<RunStep, "start" | "duration"> & { weight: number }

const AGENTS: Record<string, { trigger: string[]; steps: StepTemplate[]; failure: { step: number; error: string } }> = {
  "support-triage": {
    trigger: ["Webhook", "Slack"],
    steps: [
      { name: "Classify ticket", kind: "llm", weight: 2, tokens: 1840 },
      { name: "search_help_center", kind: "retrieval", weight: 1.5, args: { query: "refund after 30 days", top_k: 5 }, result: { hits: 5, best: "Refunds and returns policy" } },
      { name: "get_customer", kind: "tool", weight: 1, args: { email: "dana@northwind.io" }, result: { plan: "Team", seats: 14, mrr: 420 } },
      { name: "Draft reply", kind: "llm", weight: 4, tokens: 3120 },
      { name: "post_zendesk_comment", kind: "tool", weight: 1, args: { ticket: 48213, public: false }, result: { ok: true } },
    ],
    failure: { step: 4, error: "Zendesk API returned 429 Too Many Requests. Retry after 30s." },
  },
  "research-assistant": {
    trigger: ["API", "Schedule"],
    steps: [
      { name: "Plan research", kind: "llm", weight: 2, tokens: 2210 },
      { name: "web_search", kind: "tool", weight: 3, args: { q: "EU AI Act GPAI obligations 2026" }, result: { results: 8 } },
      { name: "fetch_page", kind: "tool", weight: 2.5, args: { url: "https://eur-lex.europa.eu/eli/reg/2024/1689" }, result: { bytes: 412883 } },
      { name: "Summarize findings", kind: "llm", weight: 6, tokens: 9840 },
    ],
    failure: { step: 2, error: "fetch_page timed out after 30s waiting for eur-lex.europa.eu." },
  },
  "code-reviewer": {
    trigger: ["Webhook", "API"],
    steps: [
      { name: "get_pull_request", kind: "tool", weight: 1, args: { repo: "acme/storefront", number: 1287 }, result: { files: 9, additions: 214 } },
      { name: "search_codebase", kind: "retrieval", weight: 2, args: { query: "useDebouncedSearch" }, result: { hits: 3 } },
      { name: "Review diff", kind: "llm", weight: 7, tokens: 14200 },
      { name: "post_review", kind: "tool", weight: 1, args: { comments: 4, event: "COMMENT" }, result: { ok: true } },
    ],
    failure: { step: 2, error: "Context window exceeded: 212,480 tokens requested, 200,000 allowed." },
  },
  "invoice-extractor": {
    trigger: ["Schedule", "API"],
    steps: [
      { name: "download_attachment", kind: "tool", weight: 1, args: { message_id: "msg_7f21" }, result: { pages: 3 } },
      { name: "Extract fields", kind: "llm", weight: 4, tokens: 4380 },
      { name: "validate_totals", kind: "tool", weight: 0.5, args: { currency: "EUR" }, result: { ok: true, total: 1840.5 } },
      { name: "create_bill", kind: "tool", weight: 1, args: { vendor: "Kontor GmbH", amount: 1840.5 }, result: { id: "bill_2291" } },
    ],
    failure: { step: 3, error: "QuickBooks rejected the bill: vendor \"Kontor GmbH\" does not exist." },
  },
}

const AGENT_NAMES = Object.keys(AGENTS)
const pad = (n: number) => String(n).padStart(2, "0")

function buildSteps(agent: string, duration: number, failed: boolean, running: boolean): RunStep[] {
  const tpl = AGENTS[agent]
  const last = failed ? tpl.failure.step : running ? tpl.steps.length - 2 : tpl.steps.length - 1
  const used = tpl.steps.slice(0, last + 1)
  const total = used.reduce((s, x) => s + x.weight, 0)
  let at = 0
  return used.map(({ weight, ...step }, i) => {
    const d = Math.round(((weight / total) * duration) * 10) / 10
    const out: RunStep = { ...step, start: Math.round(at * 10) / 10, duration: d }
    at += d
    if (failed && i === last) {
      out.error = tpl.failure.error
      delete out.result
    }
    return out
  })
}

function buildRuns(): AgentRun[] {
  const rand = seeded(91)
  let daysBack = 0
  let minutes = 17 * 60 + 42
  return Array.from({ length: 48 }, (_, i) => {
    minutes -= 9 + Math.floor(rand() * (i < 14 ? 70 : 420))
    while (minutes < 0) {
      minutes += 24 * 60
      daysBack += 1
    }
    const agent = AGENT_NAMES[Math.floor(rand() * AGENT_NAMES.length)]
    const roll = rand()
    const status: RunStatus = i < 2 ? "running" : roll < 0.14 ? "failed" : "succeeded"
    const duration = Math.round((6 + rand() * 80) * 10) / 10
    const steps = buildSteps(agent, duration, status === "failed", status === "running")
    const tokens = steps.reduce((s, x) => s + (x.tokens ?? 0), 0) + Math.round(rand() * 2400)
    const seconds = Math.floor(rand() * 60)
    const triggers = AGENTS[agent].trigger
    return {
      id: `run_${(0x5a3f1 + i * 7919).toString(36)}`,
      agent,
      trigger: triggers[Math.floor(rand() * triggers.length)],
      status,
      duration,
      tokens,
      cost: (tokens / 1e6) * 12,
      started: `${dayLabel(daysBack)}, ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}:${pad(seconds)}`,
      daysBack,
      steps,
      error: status === "failed" ? AGENTS[agent].failure.error : undefined,
    }
  })
}

const RUNS = buildRuns()
const RANGE_DAYS: Record<DashboardRange, number> = { "24h": 1, "7d": 7, "30d": 30 }

const SERIES_BASE: Record<DashboardRange, number> = { "24h": 38, "7d": 880, "30d": 840 }
const MEDIAN: Record<DashboardRange, number> = { "24h": 18.4, "7d": 21.2, "30d": 22.9 }
const DELTAS: Record<DashboardRange, { runs: number; success: number; median: number; cost: number }> = {
  "24h": { runs: 0.064, success: 0.012, median: -0.051, cost: -0.022 },
  "7d": { runs: 0.141, success: -0.008, median: 0.034, cost: 0.017 },
  "30d": { runs: 0.392, success: 0.026, median: -0.112, cost: -0.064 },
}

function runsFor(range: DashboardRange) {
  const rand = seeded(range.length * 31 + RANGE_DAYS[range])
  const labels = rangeLabels(range)
  const series = labels.map((label, i) => {
    const shape = range === "24h" ? 0.3 + 0.7 * Math.max(0, Math.sin(((i - 5) / 24) * Math.PI * 1.6)) : (labels.length - 1 - i) % 7 >= 5 ? 0.55 : 1
    const total = Math.round(SERIES_BASE[range] * shape * (0.8 + rand() * 0.4))
    const failed = Math.round(total * (0.04 + rand() * 0.08))
    const running = i === labels.length - 1 ? 2 : 0
    return { label, succeeded: total - failed - running, failed, running }
  })
  const runs = series.reduce((s, p) => s + p.succeeded + p.failed + p.running, 0)
  const succeeded = series.reduce((s, p) => s + p.succeeded, 0)
  return {
    series,
    kpis: { runs, success: succeeded / runs, median: MEDIAN[range], costPerRun: 0.162 + RANGE_DAYS[range] * 0.001 },
    deltas: DELTAS[range],
    runs: RUNS.filter((r) => r.daysBack < RANGE_DAYS[range]),
  }
}

export { AGENT_NAMES, buildSteps, runsFor }
export type { AgentRun, RunStatus, RunStep, StepKind }
