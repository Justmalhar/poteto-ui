import type { AwayItem } from "@/components/dashboard/away-summary"

export const AWAY_ITEMS: AwayItem[] = [
  { id: "n1", group: "needs", title: "Approve refund over $500", meta: "Triage agent, 2h ago" },
  { id: "n2", group: "needs", title: "Post summary to #product", meta: "Research agent, 48m ago" },
  { id: "n3", group: "needs", title: "Merge Retry flaky webhooks", meta: "Coding agent, 20m ago" },
  { id: "f1", group: "failed", title: "Deploy search-api", meta: "Build timed out after 10 min" },
  { id: "f2", group: "failed", title: "Sync CRM contacts", meta: "Rate limited by the CRM" },
  { id: "d1", group: "done", title: "Labelled 41 inbox tickets", meta: "Triage agent" },
  { id: "d2", group: "done", title: "checkout-qa v14 eval", meta: "96% pass, 2 regressions" },
  { id: "d3", group: "done", title: "Weekly spend report", meta: "Sent to finance" },
  { id: "d4", group: "done", title: "Refreshed pricing FAQ embeddings", meta: "Knowledge base" },
]
