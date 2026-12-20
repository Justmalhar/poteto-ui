import type { AgentLane } from "@/components/dashboard/agent-lanes"

// Minutes after 09:00. Blocks without an end run up to the current time.
export const AGENT_LANES: AgentLane[] = [
  {
    id: "triage",
    agent: "Triage agent",
    model: "Haiku 5.5",
    blocks: [
      { id: "t1", label: "Label inbox", start: 2, end: 14, status: "done", cost: 0.04 },
      { id: "t2", label: "Escalate ticket 2291", start: 18, end: 27, status: "done", cost: 0.02 },
      { id: "t3", label: "Draft refund reply", start: 34, status: "waiting", detail: "Refund over $500 needs approval", cost: 0.03 },
    ],
  },
  {
    id: "coder",
    agent: "Coding agent",
    model: "Opus 5.5",
    blocks: [
      { id: "c1", label: "Fix flaky webhook test", start: 0, end: 22, status: "done", cost: 0.61 },
      { id: "c2", label: "Run test suite", start: 23, end: 31, status: "failed", detail: "3 tests failed in billing", cost: 0.08 },
      { id: "c3", label: "Patch billing tests", start: 33, status: "running", cost: 0.27 },
    ],
  },
  {
    id: "research",
    agent: "Research agent",
    model: "Sonnet 5.5",
    blocks: [
      { id: "r1", label: "Read competitor docs", start: 6, end: 29, status: "done", cost: 0.33 },
      { id: "r2", label: "Publish summary", start: 30, status: "waiting", detail: "Posting to #product needs approval", cost: 0.01 },
    ],
  },
  {
    id: "evals",
    agent: "Eval runner",
    model: "Haiku 5.5",
    blocks: [
      { id: "v1", label: "checkout-qa v14", start: 10, end: 25, status: "done", cost: 0.12 },
      { id: "v2", label: "checkout-qa v15", start: 38, status: "running", cost: 0.05 },
    ],
  },
]
