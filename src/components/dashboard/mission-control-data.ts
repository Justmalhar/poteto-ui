import { BookOpenIcon, CoinsIcon, GaugeIcon, InboxIcon, RadarIcon, ScrollTextIcon, SettingsIcon, WorkflowIcon } from "lucide-react"
import type { ActivityEvent } from "@/components/dashboard/activity-feed"
import type { AgentLane, LaneBlock } from "@/components/dashboard/agent-lanes"
import type { AgentNode, AgentNodeStatus } from "@/components/dashboard/agent-tree"
import type { InboxItem } from "@/components/dashboard/agent-inbox"
import type { AwayItem } from "@/components/dashboard/away-summary"
import type { DashboardSidebarSection, DashboardUsage, DashboardUser, DashboardWorkspace } from "@/components/dashboard/dashboard-sidebar"
import type { TraceSpan } from "@/components/dashboard/trace-waterfall"

type MissionControlData = {
  /** One lane per agent. Block ids double as run ids and inbox item ids. */
  lanes: AgentLane[]
  /** Minutes after 09:00. */
  now: number
  inbox: InboxItem[]
  activity: ActivityEvent[]
  /** Leave it out when nothing happened while the operator was gone. Done item ids are lane block ids, so View opens the run. */
  away?: { away: string; since: string; done: AwayItem[] }
  runsToday: number
  runsDelta: number
  /** Spend before the lanes' window opened; lane costs are added on top. */
  spendBefore: number
  spendDelta: number
}

const AGENTS = {
  triage: { name: "Triage agent", model: "Haiku 5.5" },
  coder: { name: "Coding agent", model: "Opus 5.5" },
  research: { name: "Research agent", model: "Sonnet 5.5" },
  evals: { name: "Eval runner", model: "Haiku 5.5" },
  knowledge: { name: "Knowledge agent", model: "Sonnet 5.5" },
} as const

const lane = (id: keyof typeof AGENTS, blocks: LaneBlock[]): AgentLane => ({ id, agent: AGENTS[id].name, model: AGENTS[id].model, blocks })

const ada = { name: "Ada Okafor", kind: "person", initials: "AO" } as const
const actor = (id: keyof typeof AGENTS) => ({ name: AGENTS[id].name, kind: "agent" }) as const

const MISSION_CONTROL: MissionControlData = {
  now: 44,
  runsToday: 128,
  runsDelta: 0.12,
  spendBefore: 31.62,
  spendDelta: -0.041,
  lanes: [
    lane("triage", [
      { id: "t1", label: "Label inbox", start: 2, end: 14, status: "done", cost: 0.04 },
      { id: "t2", label: "Escalate ticket 2291", start: 18, end: 27, status: "done", cost: 0.02 },
      { id: "t3", label: "Refund reply for 2291", start: 34, status: "waiting", detail: "Refunds need a person to sign off", cost: 0.03 },
    ]),
    lane("coder", [
      { id: "c1", label: "Fix flaky webhook test", start: 0, end: 22, status: "done", cost: 0.61 },
      { id: "c2", label: "Run test suite", start: 23, end: 31, status: "failed", detail: "3 tests failed in billing", cost: 0.08 },
      { id: "c3", label: "Patch billing tests", start: 33, status: "running", cost: 0.27 },
    ]),
    lane("research", [
      { id: "r1", label: "Read competitor docs", start: 6, end: 29, status: "done", cost: 0.33 },
      { id: "r2", label: "Post summary to #product", start: 30, status: "waiting", detail: "Posting to a public channel needs approval", cost: 0.18 },
    ]),
    lane("evals", [
      { id: "v1", label: "checkout-qa v14", start: 10, end: 25, status: "done", cost: 0.12 },
      { id: "v2", label: "checkout-qa v15", start: 38, status: "running", cost: 0.05 },
    ]),
    lane("knowledge", [
      { id: "k1", label: "Index pricing docs", start: 12, end: 30, status: "done", cost: 0.19 },
      { id: "k2", label: "Refresh FAQ embeddings", start: 36, status: "running", cost: 0.06 },
    ]),
  ],
  inbox: [
    {
      id: "t3",
      title: "Refund reply for ticket 2291",
      agent: AGENTS.triage.name,
      time: "10m",
      status: "review",
      summary: "Drafted a $49.00 refund for a duplicate March charge and a short reply to the customer.",
      detail: "Refunds need a person to sign off. Nothing is sent until approved.",
    },
    {
      id: "r2",
      title: "Post competitor summary to #product",
      agent: AGENTS.research.name,
      time: "14m",
      status: "review",
      summary: "Wrote a one page summary of 6 competitor changelogs with 3 pricing changes worth a look.",
      detail: "Posting to a public channel needs approval.",
    },
    { id: "c2", title: "Run test suite", agent: AGENTS.coder.name, time: "13m", status: "failed", summary: "3 tests failed in billing after the webhook fix.", detail: "Retry runs the suite again on the patched branch." },
    { id: "c3", title: "Patch billing tests", agent: AGENTS.coder.name, time: "11m", status: "running", summary: "Updating 3 billing fixtures to the new retry payload." },
    { id: "k2", title: "Refresh FAQ embeddings", agent: AGENTS.knowledge.name, time: "8m", status: "running", summary: "Re-embedding 212 FAQ chunks after the pricing update." },
    { id: "v2", title: "checkout-qa v15", agent: AGENTS.evals.name, time: "6m", status: "running", summary: "Scoring 140 checkout cases. 61 of 140 done." },
    { id: "t2", title: "Escalate ticket 2291", agent: AGENTS.triage.name, time: "17m", status: "done", summary: "Flagged a duplicate charge and routed it to billing.", outcome: "Approved" },
  ],
  away: {
    away: "1h 20m",
    since: "08:24",
    done: [
      { id: "t1", group: "done", title: "Labelled 41 inbox tickets", meta: AGENTS.triage.name },
      { id: "v1", group: "done", title: "checkout-qa v14 eval", meta: "96% pass, 2 regressions" },
      { id: "k1", group: "done", title: "Indexed the pricing docs", meta: AGENTS.knowledge.name },
    ],
  },
  activity: [
    { id: "a1", day: "Today", actor: actor("evals"), verb: "started a run on", object: { label: "checkout-qa v15" }, time: "6m ago" },
    { id: "a2", day: "Today", actor: actor("triage"), verb: "asked for approval on", object: { label: "Refund reply for 2291" }, time: "10m ago", attachment: { type: "status", label: "Needs review", tone: "warn" } },
    { id: "a3", day: "Today", actor: actor("coder"), verb: "failed", object: { label: "Run test suite" }, time: "13m ago", attachment: { type: "status", label: "3 failed", tone: "destructive" } },
    { id: "a4", day: "Today", actor: actor("research"), verb: "asked to post in", object: { label: "#product" }, time: "14m ago", attachment: { type: "status", label: "Needs review", tone: "warn" } },
    { id: "a5", day: "Today", actor: actor("knowledge"), verb: "indexed", object: { label: "Pricing docs" }, time: "14m ago", attachment: { type: "file", name: "pricing-2027.pdf" } },
    { id: "a6", day: "Today", actor: ada, verb: "approved", object: { label: "Escalate ticket 2291" }, time: "17m ago", attachment: { type: "status", label: "Approved", tone: "ok" } },
    { id: "a7", day: "Today", actor: actor("coder"), verb: "pushed a fix for", object: { label: "Flaky webhook test" }, time: "22m ago", attachment: { type: "diff", added: 64, removed: 12 } },
    { id: "a8", day: "Yesterday", actor: actor("evals"), verb: "finished", object: { label: "checkout-qa v14" }, time: "Yesterday, 18:10", attachment: { type: "status", label: "2 regressions", tone: "warn" } },
  ],
}

const idleLanes = MISSION_CONTROL.lanes.map((l) => ({
  ...l,
  blocks: l.blocks.map((b) => ({ ...b, status: "done" as const, end: b.end ?? Math.min(b.start + 6, 43), detail: undefined })),
}))

const MISSION_CONTROL_QUIET: MissionControlData = {
  ...MISSION_CONTROL,
  lanes: idleLanes,
  runsToday: 96,
  runsDelta: -0.08,
  spendBefore: 22.4,
  spendDelta: -0.12,
  inbox: MISSION_CONTROL.inbox.map((i) => ({ ...i, status: "done", outcome: "Approved" })),
  away: undefined,
  activity: MISSION_CONTROL.activity.filter((e) => !e.attachment || e.attachment.type !== "status" || e.attachment.tone !== "warn"),
}

const MC_WORKSPACES: DashboardWorkspace[] = [
  { id: "acme", name: "Acme AI", plan: "Team plan" },
  { id: "lab", name: "Research Lab", plan: "Pro plan" },
]

function mcSections(counts: { review: number; runs: number }): DashboardSidebarSection[] {
  return [
    {
      id: "operate",
      items: [
        { id: "mission", label: "Mission control", icon: RadarIcon },
        { id: "inbox", label: "Inbox", icon: InboxIcon, count: counts.review || undefined },
        { id: "runs", label: "Agent runs", icon: WorkflowIcon, count: counts.runs },
        { id: "traces", label: "Traces", icon: ScrollTextIcon },
        { id: "knowledge", label: "Knowledge", icon: BookOpenIcon },
      ],
    },
    {
      id: "platform",
      label: "Platform",
      items: [
        { id: "usage", label: "Usage", icon: GaugeIcon },
        { id: "billing", label: "Billing", icon: CoinsIcon },
        { id: "settings", label: "Settings", icon: SettingsIcon },
      ],
    },
  ]
}

const MC_USAGE: DashboardUsage = { used: 14_200, total: 20_000, label: "Credits" }
const MC_USER: DashboardUser = { name: "Ada Okafor", email: "ada@acme.ai" }

const TOOL: Record<string, string> = { triage: "zendesk.get_ticket", coder: "run_tests", evals: "run_eval", knowledge: "embed_chunks" }

type RunDetail = { kind: "trace"; root: TraceSpan } | { kind: "tree"; root: AgentNode }

/** The run behind a lane block, built from the block alone so every view of it agrees. */
function runDetail(block: LaneBlock, laneOf: AgentLane, now: number): RunDetail {
  const seconds = Math.max(1, ((block.end ?? now) - block.start) * 60)
  const cost = block.cost ?? 0
  if (laneOf.id === "research") {
    const status: AgentNodeStatus = block.status
    return {
      kind: "tree",
      root: {
        id: block.id,
        name: block.label,
        model: laneOf.model,
        status,
        cost: cost * 0.3,
        elapsed: Math.round(seconds),
        approval: block.status === "waiting" ? block.detail : undefined,
        children: [
          { id: `${block.id}-crawl`, name: "Crawl changelogs", model: "Haiku 5.5", status: "done", cost: cost * 0.25, elapsed: Math.round(seconds * 0.4) },
          { id: `${block.id}-sum`, name: "Summarise findings", model: "Sonnet 5.5", status: "done", cost: cost * 0.45, elapsed: Math.round(seconds * 0.35) },
        ],
      },
    }
  }
  const round = (n: number) => Math.round(n * 10) / 10
  const children: TraceSpan[] = [
    { id: `${block.id}-plan`, name: "Plan steps", kind: "llm", start: round(seconds * 0.01), duration: round(seconds * 0.1), cost: cost * 0.15, tokens: Math.round(cost * 0.15 * 90_000), input: block.label, output: "3 steps planned" },
    {
      id: `${block.id}-tool`,
      name: TOOL[laneOf.id] ?? "call_tool",
      kind: "tool",
      start: round(seconds * 0.12),
      duration: round(seconds * 0.4),
      ...(block.status === "failed" ? { error: block.detail ?? "The tool call failed" } : { output: "ok" }),
    },
  ]
  if (block.status !== "failed") {
    children.push({ id: `${block.id}-write`, name: "Write result", kind: "llm", start: round(seconds * 0.54), duration: round(seconds * 0.36), cost: cost * 0.85, tokens: Math.round(cost * 0.85 * 90_000) })
  }
  if (block.status === "waiting") {
    children.push({ id: `${block.id}-ask`, name: "request_approval", kind: "tool", start: round(seconds * 0.91), duration: round(seconds * 0.09), output: block.detail })
  }
  return { kind: "trace", root: { id: block.id, name: block.label, kind: "agent", start: 0, duration: round(seconds), cost, children } }
}

export { MISSION_CONTROL, MISSION_CONTROL_QUIET, MC_WORKSPACES, MC_USAGE, MC_USER, mcSections, runDetail }
export type { MissionControlData, RunDetail }
