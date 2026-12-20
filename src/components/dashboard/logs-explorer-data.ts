import { ActivityIcon, GaugeIcon, KeyRoundIcon, MessageSquareHeartIcon, ScrollTextIcon, SettingsIcon, ShieldCheckIcon } from "lucide-react"
import type { DashboardSidebarSection } from "@/components/dashboard/dashboard-sidebar"
import type { LogEntry } from "@/components/dashboard/log-stream"
import type { SampleLogEntry } from "@/components/dashboard/log-stream-data"

const LOGS_SECTIONS: DashboardSidebarSection[] = [
  {
    id: "monitor",
    items: [
      { id: "logs", label: "Logs", icon: ScrollTextIcon },
      { id: "runs", label: "Agent runs", icon: ActivityIcon, count: 128 },
      { id: "feedback", label: "Feedback", icon: MessageSquareHeartIcon },
      { id: "guardrails", label: "Guardrails", icon: ShieldCheckIcon },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "usage", label: "Usage", icon: GaugeIcon },
      { id: "keys", label: "API keys", icon: KeyRoundIcon, count: 4 },
      { id: "settings", label: "Settings", icon: SettingsIcon },
    ],
  },
]

type LogQueryToken = { key?: string; value: string }
type LogLevelFilter = "all" | LogEntry["level"]

const QUERY_KEYS = ["model", "status", "route", "level", "id"] as const

/** Splits "model:large timeout" into chips. Unknown keys stay as free text. */
function parseQuery(text: string): LogQueryToken[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => {
      const at = part.indexOf(":")
      const key = part.slice(0, at).toLowerCase()
      const value = part.slice(at + 1)
      return at > 0 && value && (QUERY_KEYS as readonly string[]).includes(key) ? { key, value } : { value: part }
    })
}

function tokenMatches(entry: LogEntry, token: LogQueryToken) {
  const v = token.value.toLowerCase()
  switch (token.key) {
    case "model":
      return entry.model.toLowerCase().includes(v)
    case "status":
      // "status:4xx" and "status:4" both mean any 4xx.
      return String(entry.status).startsWith(v.replace(/x+$/, ""))
    case "route":
      return entry.route.toLowerCase().includes(v)
    case "level":
      return entry.level === v
    case "id":
      return entry.id.toLowerCase().includes(v)
    default:
      return [entry.route, entry.model, entry.id, entry.message ?? ""].some((s) => s.toLowerCase().includes(v))
  }
}

/** Chips with the same key are alternatives; different keys must all match. */
function matchesQuery(entry: LogEntry, tokens: LogQueryToken[]) {
  const groups = new Map<string, LogQueryToken[]>()
  for (const t of tokens) groups.set(t.key ?? `text:${t.value}`, [...(groups.get(t.key ?? `text:${t.value}`) ?? []), t])
  return [...groups.values()].every((group) => group.some((t) => tokenMatches(entry, t)))
}

type LogPhase = { name: string; start: number; duration: number; tone: "wait" | "model" | "edge" }

type LogDetail = {
  request: string
  response: string
  requestHeaders: [string, string][]
  responseHeaders: [string, string][]
  phases: LogPhase[]
}

const PROMPTS = [
  "Summarise this support ticket in two sentences and suggest a reply.",
  "Classify the sentiment of each review below as positive, neutral or negative.",
  "Draft release notes for the changes in this diff.",
  "Answer the question using only the attached policy document.",
  "Extract the invoice number, total and due date as JSON.",
]
const ANSWERS = [
  "The customer was charged twice for the March invoice and wants a refund. Suggested reply: apologise, confirm the duplicate charge and issue the refund today.",
  "1. positive\n2. negative\n3. neutral\n4. positive",
  "Faster cold starts, a fix for duplicate webhook deliveries and a new batch endpoint.",
  "Employees can carry over up to five unused days into the next year.",
  "{\"invoice\": \"INV-20931\", \"total\": 1240.5, \"due\": \"2027-01-15\"}",
]

/** Request and response bodies, headers and a timing breakdown for one seeded request. */
function logDetail(entry: SampleLogEntry): LogDetail {
  const n = entry.seq
  const embed = entry.route === "/v1/embeddings"
  const text = PROMPTS[n % PROMPTS.length]
  const request = embed
    ? { model: entry.model, input: [text], encoding_format: "float" }
    : { model: entry.model, max_tokens: 1280, stream: n % 3 === 2, messages: [{ role: "user", content: text }] }

  let response: unknown
  if (entry.status === 429) response = { type: "error", error: { type: "rate_limit_error", message: "This key sent more than 600 requests in a minute. Retry after 2 seconds." } }
  else if (entry.status === 500) response = { type: "error", error: { type: "api_error", message: entry.message } }
  else if (embed) response = { object: "list", model: entry.model, data: [{ index: 0, embedding: [0.0182, -0.0447, 0.0091, "1021 more"] }], usage: { input_tokens: entry.input } }
  else
    response = {
      id: `msg_${entry.id.slice(4)}`,
      model: entry.model,
      stop_reason: entry.output > 1240 ? "max_tokens" : "end_turn",
      content: [{ type: "text", text: ANSWERS[n % ANSWERS.length] }],
      usage: { input_tokens: entry.input, output_tokens: entry.output },
    }

  const requestHeaders: [string, string][] = [
    ["content-type", "application/json"],
    ["authorization", "Bearer sk-live-...a91f"],
    ["user-agent", n % 2 ? "acme-python/2.4.1" : "acme-node/5.0.3"],
    ["x-project", n % 3 ? "support-desk" : "docs-search"],
  ]
  const responseHeaders: [string, string][] = [
    ["request-id", entry.id],
    ["content-type", "application/json"],
    ["ratelimit-limit", "600"],
    ["ratelimit-remaining", entry.status === 429 ? "0" : String(600 - (n % 480))],
  ]
  if (entry.status === 429) responseHeaders.push(["retry-after", "2"])

  const edge = 3 + (n % 5)
  const auth = 2 + (n % 4)
  let phases: LogPhase[]
  if (entry.status === 429) {
    phases = [
      { name: "Edge", start: 0, duration: edge, tone: "edge" },
      { name: "Auth", start: edge, duration: auth, tone: "edge" },
      { name: "Rate limit check", start: edge + auth, duration: Math.max(1, entry.latency - edge - auth), tone: "wait" },
    ]
  } else {
    const queue = Math.round(entry.latency * 0.06)
    const post = 4 + (n % 9)
    const model = Math.max(1, entry.latency - edge - auth - queue - post)
    const prefill = embed ? model : Math.round(model * 0.28)
    phases = [
      { name: "Edge", start: 0, duration: edge, tone: "edge" },
      { name: "Auth", start: edge, duration: auth, tone: "edge" },
      { name: "Queue", start: edge + auth, duration: queue, tone: "wait" },
      { name: embed ? "Embed" : "Time to first token", start: edge + auth + queue, duration: prefill, tone: "model" },
      ...(embed ? [] : [{ name: entry.status === 500 ? "Generation, failed" : "Generation", start: edge + auth + queue + prefill, duration: model - prefill, tone: "model" as const }]),
      { name: "Response", start: edge + auth + queue + model, duration: post, tone: "edge" },
    ]
  }

  return {
    request: JSON.stringify(request, null, 2),
    response: JSON.stringify(response, null, 2),
    requestHeaders,
    responseHeaders,
    phases,
  }
}

export { LOGS_SECTIONS, QUERY_KEYS, logDetail, matchesQuery, parseQuery }
export type { LogDetail, LogLevelFilter, LogPhase, LogQueryToken }
