import { Badge } from "@/components/ui/badge"
import type { DataTableColumn } from "@/components/dashboard/data-table"

type RunStatus = "succeeded" | "failed" | "running" | "queued"

type AgentRunRow = {
  id: string
  agent: string
  model: string
  status: RunStatus
  trigger: string
  duration: number
  tokens: number
  cost: number
  started: string
}

const RUN_AGENTS = ["support-triage", "research-assistant", "code-reviewer", "invoice-extractor", "release-notes"]
const RUN_MODELS = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5"]
const TRIGGERS = ["Webhook", "Schedule", "API", "Slack"]
const PRICE: Record<string, number> = { "claude-opus-5-5": 24, "claude-sonnet-5-5": 9, "claude-haiku-5-5": 2.4 }

function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

const pad = (n: number) => String(n).padStart(2, "0")

function buildRuns(count = 48): AgentRunRow[] {
  const rand = seeded(7)
  let minutes = 17 * 60 + 48
  let day = 20
  return Array.from({ length: count }, (_, i) => {
    minutes -= 6 + Math.floor(rand() * 90)
    while (minutes < 0) {
      minutes += 24 * 60
      day -= 1
    }
    const model = RUN_MODELS[Math.floor(rand() * RUN_MODELS.length)]
    const roll = rand()
    const status: RunStatus = i < 2 ? "running" : i === 2 ? "queued" : roll < 0.16 ? "failed" : "succeeded"
    const tokens = 1200 + Math.round(rand() * 38000)
    return {
      id: `run_${(0x4b2e7 + i * 7919).toString(36)}`,
      agent: RUN_AGENTS[Math.floor(rand() * RUN_AGENTS.length)],
      model,
      status,
      trigger: TRIGGERS[Math.floor(rand() * TRIGGERS.length)],
      duration: status === "queued" ? 0 : Math.round((4 + rand() * 120) * 10) / 10,
      tokens: status === "queued" ? 0 : tokens,
      cost: status === "queued" ? 0 : (tokens / 1e6) * PRICE[model],
      started: `Dec ${day}, ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`,
    }
  })
}

const AGENT_RUNS = buildRuns()

const STATUS_BADGE: Record<RunStatus, { label: string; variant: "ok" | "destructive" | "warn" | "outline" }> = {
  succeeded: { label: "Succeeded", variant: "ok" },
  failed: { label: "Failed", variant: "destructive" },
  running: { label: "Running", variant: "warn" },
  queued: { label: "Queued", variant: "outline" },
}

const num = new Intl.NumberFormat("en-US")
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 3, maximumFractionDigits: 3 })

function RunStatusBadge({ status }: { status: RunStatus }) {
  const { label, variant } = STATUS_BADGE[status]
  return <Badge variant={variant}>{label}</Badge>
}

const RUN_COLUMNS: DataTableColumn<AgentRunRow>[] = [
  { id: "status", header: "Status", value: (r) => r.status, cell: (r) => <RunStatusBadge status={r.status} />, sortable: true, width: 120 },
  { id: "id", header: "Run", value: (r) => r.id, cell: (r) => <span className="font-mono text-caption">{r.id}</span>, hideable: false, width: 130 },
  { id: "agent", header: "Agent", value: (r) => r.agent, cell: (r) => <span className="font-medium">{r.agent}</span>, sortable: true },
  { id: "model", header: "Model", value: (r) => r.model, cell: (r) => <span className="text-muted-foreground">{r.model}</span>, sortable: true },
  { id: "trigger", header: "Trigger", value: (r) => r.trigger, cell: (r) => <span className="text-muted-foreground">{r.trigger}</span>, defaultHidden: true },
  {
    id: "duration",
    header: "Duration",
    value: (r) => r.duration,
    cell: (r) => (r.status === "queued" ? "Waiting" : r.status === "running" ? "Live" : `${r.duration.toFixed(1)}s`),
    sortable: true,
    align: "right",
    width: 96,
  },
  { id: "tokens", header: "Tokens", value: (r) => r.tokens, cell: (r) => num.format(r.tokens), sortable: true, align: "right", width: 96 },
  { id: "cost", header: "Cost", value: (r) => r.cost, cell: (r) => usd.format(r.cost), sortable: true, align: "right", width: 88 },
  { id: "started", header: "Started", value: (r) => r.started, cell: (r) => <span className="text-muted-foreground">{r.started}</span>, width: 120 },
]

export { AGENT_RUNS, RUN_AGENTS, RUN_COLUMNS, RUN_MODELS, RunStatusBadge, STATUS_BADGE, buildRuns }
export type { AgentRunRow, RunStatus }
