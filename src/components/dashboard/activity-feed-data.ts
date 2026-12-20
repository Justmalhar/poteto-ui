import type { ActivityEvent } from "@/components/dashboard/activity-feed"

const ada = { name: "Ada Okafor", kind: "person", initials: "AO" } as const
const ravi = { name: "Ravi Menon", kind: "person", initials: "RM" } as const
const triage = { name: "Triage agent", kind: "agent" } as const
const coder = { name: "Coding agent", kind: "agent" } as const
const evals = { name: "Eval runner", kind: "agent" } as const

export const ACTIVITY_EVENTS: ActivityEvent[] = [
  { id: "e1", day: "Today", actor: coder, verb: "opened a pull request for", object: { label: "Retry flaky webhooks", href: "#pr-482" }, time: "4m ago", attachment: { type: "diff", added: 128, removed: 14 } },
  { id: "e2", day: "Today", actor: ada, verb: "approved", object: { label: "Refund over $500", href: "#approval-91" }, time: "18m ago", attachment: { type: "status", label: "Approved", tone: "ok" } },
  { id: "e3", day: "Today", actor: triage, verb: "labelled 12 issues in", object: { label: "support-inbox", href: "#support-inbox" }, time: "42m ago" },
  { id: "e4", day: "Today", actor: evals, verb: "finished a run on", object: { label: "checkout-qa v14", href: "#eval-14" }, time: "1h ago", attachment: { type: "status", label: "2 regressions", tone: "warn" } },
  { id: "e5", day: "Today", actor: ravi, verb: "uploaded", object: { label: "Pricing FAQ", href: "#kb-pricing" }, time: "2h ago", attachment: { type: "file", name: "pricing-faq-2026.pdf" } },
  { id: "e6", day: "Yesterday", actor: coder, verb: "failed to deploy", object: { label: "search-api", href: "#deploy-311" }, time: "Yesterday, 17:40", attachment: { type: "status", label: "Failed", tone: "destructive" } },
  { id: "e7", day: "Yesterday", actor: ada, verb: "commented on", object: { label: "Retry flaky webhooks", href: "#pr-482" }, time: "Yesterday, 15:12" },
  { id: "e8", day: "Yesterday", actor: triage, verb: "escalated", object: { label: "Ticket 2291", href: "#ticket-2291" }, time: "Yesterday, 11:03", attachment: { type: "status", label: "Needs review", tone: "secondary" } },
  { id: "e9", day: "Mon, 14 Dec", actor: coder, verb: "merged", object: { label: "Stream tool results", href: "#pr-476" }, time: "14 Dec, 16:20", attachment: { type: "diff", added: 342, removed: 97 } },
  { id: "e10", day: "Mon, 14 Dec", actor: ravi, verb: "invited", object: { label: "Lena Park", href: "#members" }, time: "14 Dec, 09:45" },
]

// Cycled by the live demo; ids are assigned when each one is added.
export const LIVE_POOL: Omit<ActivityEvent, "id">[] = [
  { day: "Today", actor: triage, verb: "closed", object: { label: "Ticket 2304", href: "#ticket-2304" }, time: "Just now", attachment: { type: "status", label: "Resolved", tone: "ok" } },
  { day: "Today", actor: coder, verb: "pushed 3 commits to", object: { label: "Retry flaky webhooks", href: "#pr-482" }, time: "Just now", attachment: { type: "diff", added: 41, removed: 6 } },
  { day: "Today", actor: evals, verb: "started a run on", object: { label: "checkout-qa v15", href: "#eval-15" }, time: "Just now" },
  { day: "Today", actor: ada, verb: "attached", object: { label: "Release notes", href: "#notes" }, time: "Just now", attachment: { type: "file", name: "release-notes.md" } },
]
