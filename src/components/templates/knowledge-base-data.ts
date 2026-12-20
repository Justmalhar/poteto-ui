import { seeded, type DashboardRange } from "@/components/templates/usage-dashboard-shell"
import { rangeLabels } from "@/components/templates/usage-dashboard-data"

type DocStatus = "indexing" | "ready" | "failed"
type KbDocument = {
  id: string
  name: string
  source: SourceId
  status: DocStatus
  /** 0 to 1 while indexing. */
  progress?: number
  error?: string
  chunks: number
  tokens: number
  updated: string
}

type SourceId = "upload" | "notion" | "drive" | "github" | "website"
type SyncState = "synced" | "syncing" | "error" | "disconnected"
type Connector = { id: Exclude<SourceId, "upload">; name: string; detail: string; state: SyncState; lastSync: string; items: number; error?: string }

const CONNECTORS: Connector[] = [
  { id: "notion", name: "Notion", detail: "Help Center workspace", state: "synced", lastSync: "4 minutes ago", items: 412 },
  { id: "drive", name: "Google Drive", detail: "Shared drive: Policies", state: "syncing", lastSync: "Syncing now", items: 96 },
  { id: "github", name: "GitHub", detail: "acme/docs, main branch", state: "synced", lastSync: "2 hours ago", items: 238 },
  { id: "website", name: "Website", detail: "docs.acme.dev sitemap", state: "error", lastSync: "Yesterday", items: 1204, error: "robots.txt blocked 3 URLs" },
]

const SOURCE_LABEL: Record<SourceId, string> = { upload: "Upload", notion: "Notion", drive: "Google Drive", github: "GitHub", website: "Website" }

const DOCUMENTS: KbDocument[] = [
  { id: "d1", name: "Refund and returns policy", source: "notion", status: "ready", chunks: 18, tokens: 7420, updated: "Dec 20, 09:14" },
  { id: "d2", name: "Q4 pricing sheet.pdf", source: "upload", status: "indexing", progress: 0.38, chunks: 0, tokens: 0, updated: "Dec 20, 17:40" },
  { id: "d3", name: "SSO setup guide", source: "github", status: "ready", chunks: 42, tokens: 19880, updated: "Dec 19, 16:02" },
  { id: "d4", name: "Security and compliance", source: "website", status: "ready", chunks: 31, tokens: 13210, updated: "Dec 19, 11:48" },
  { id: "d5", name: "Board deck, scanned.pdf", source: "upload", status: "failed", error: "OCR timed out on page 14", chunks: 0, tokens: 0, updated: "Dec 18, 22:05" },
  { id: "d6", name: "Data retention schedule", source: "drive", status: "ready", chunks: 12, tokens: 4960, updated: "Dec 18, 10:31" },
  { id: "d7", name: "API rate limits", source: "github", status: "ready", chunks: 9, tokens: 3380, updated: "Dec 17, 14:20" },
  { id: "d8", name: "Exports and backups", source: "notion", status: "ready", chunks: 15, tokens: 6110, updated: "Dec 16, 08:55" },
]

type Passage = { id: string; document: string; location: string; snippet: string }

const PASSAGES: Passage[] = [
  { id: "p1", document: "Refund and returns policy", location: "Section 2", snippet: "Annual plans are refundable within 30 days of purchase. Refunds go back to the original payment method and take 5 to 10 business days to appear." },
  { id: "p2", document: "Refund and returns policy", location: "Section 4", snippet: "Monthly plans are not refunded, but you can cancel at any time and keep access until the end of the billing period." },
  { id: "p3", document: "SSO setup guide", location: "Okta", snippet: "SAML SSO with Okta, Azure AD and Google Workspace is available on the Business plan and above. Admins can enforce SSO for every member." },
  { id: "p4", document: "Security and compliance", location: "Certifications", snippet: "Acme is SOC 2 Type II certified and offers a HIPAA business associate agreement on the Enterprise plan." },
  { id: "p5", document: "Data retention schedule", location: "Table 1", snippet: "Audit logs are kept for 400 days on Enterprise and 90 days on Business. Deleted workspaces are purged after 30 days." },
  { id: "p6", document: "API rate limits", location: "Tiers", snippet: "Tier 3 projects can send 5,000 requests and 2 million tokens per minute. Limits reset every minute and apply per project." },
  { id: "p7", document: "Exports and backups", location: "Large exports", snippet: "Large exports can take up to two hours. If an export is still running after that, cancel it from Settings and start a new one." },
  { id: "p8", document: "Security and compliance", location: "Data residency", snippet: "Customer data can be stored in the US, the EU in Frankfurt, or Australia in Sydney. The region is chosen when the workspace is created." },
]

const STOP = new Set(["the", "and", "for", "are", "how", "what", "does", "can", "you", "your", "with", "long", "much", "is", "do", "a", "to", "of", "on", "in", "my", "we", "our"])

function terms(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
    .map((w) => w.replace(/s$/, ""))
}

/** Keyword overlap stands in for vector search so the panel runs offline and ranks the same on every render. */
function retrieve(query: string, k = 4) {
  const q = new Set(terms(query))
  if (q.size === 0) return []
  return PASSAGES.map((p) => {
    const words = terms(`${p.document} ${p.snippet}`)
    const hits = words.filter((w) => q.has(w)).length
    const coverage = [...q].filter((w) => words.includes(w)).length / q.size
    return { ...p, score: hits === 0 ? 0 : Math.min(0.97, 0.42 + coverage * 0.45 + Math.min(hits, 4) * 0.025) }
  })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
}

function answerFor(query: string, chunks: ReturnType<typeof retrieve>) {
  if (chunks.length === 0) return "No passage in the knowledge base matches this question, so the assistant would say it does not know and offer to hand off to a person."
  const [top, second] = chunks
  const lead = top.snippet.split(". ")[0].replace(/\.$/, "")
  const more = second && second.score > 0.6 ? ` ${second.snippet.split(". ")[0].replace(/\.$/, "")} [2].` : ""
  return `${lead} [1].${more}`
}

const STORAGE = {
  limitGb: 5,
  segments: [
    { label: "Uploads", gb: 1.62 },
    { label: "Notion", gb: 0.88 },
    { label: "Google Drive", gb: 0.57 },
    { label: "Website", gb: 0.24 },
    { label: "GitHub", gb: 0.11 },
  ],
}

const QUERY_BASE: Record<DashboardRange, number> = { "24h": 180, "7d": 3900, "30d": 3700 }
const KPI_DELTAS: Record<DashboardRange, { queries: number; answered: number }> = {
  "24h": { queries: 0.091, answered: 0.012 },
  "7d": { queries: 0.174, answered: -0.006 },
  "30d": { queries: 0.428, answered: 0.031 },
}
const ANSWERED: Record<DashboardRange, number> = { "24h": 0.912, "7d": 0.897, "30d": 0.884 }

function queriesFor(range: DashboardRange) {
  const rand = seeded(QUERY_BASE[range])
  const series = rangeLabels(range).map((label, i, all) => {
    const shape = range === "24h" ? 0.25 + 0.75 * Math.max(0, Math.sin(((i - 6) / 24) * Math.PI * 1.5)) : (all.length - 1 - i) % 7 >= 5 ? 0.5 : 1
    const queries = Math.round(QUERY_BASE[range] * shape * (0.85 + rand() * 0.3))
    return { label, answered: Math.round(queries * ANSWERED[range]), unanswered: Math.round(queries * (1 - ANSWERED[range])) }
  })
  return { series, total: series.reduce((s, p) => s + p.answered + p.unanswered, 0), answered: ANSWERED[range], deltas: KPI_DELTAS[range] }
}

export { CONNECTORS, DOCUMENTS, SOURCE_LABEL, STORAGE, answerFor, queriesFor, retrieve }
export type { Connector, DocStatus, KbDocument, SourceId, SyncState }
