import type { BoardTask } from "@/components/dashboard/task-board"

const BOARD_TASKS: BoardTask[] = [
  { id: "k1", column: "backlog", title: "Migrate billing webhooks to the v2 events API", agent: "code-reviewer", labels: ["backend"] },
  { id: "k2", column: "backlog", title: "Write evals for refund intent", agent: "research-assistant", labels: ["evals"] },
  { id: "k3", column: "backlog", title: "Translate onboarding emails into German", agent: "release-notes", labels: ["content"] },
  { id: "k4", column: "running", title: "Fix flaky checkout test on Safari", agent: "code-reviewer", labels: ["frontend", "bug"], link: { label: "#1294", href: "https://github.com/acme/storefront/pull/1294" } },
  { id: "k5", column: "running", title: "Summarize 212 churn interviews", agent: "research-assistant", labels: ["research"] },
  { id: "k6", column: "review", title: "Bump storefront to Next 16.2", agent: "code-reviewer", labels: ["frontend"], link: { label: "#1291", href: "https://github.com/acme/storefront/pull/1291" } },
  { id: "k7", column: "review", title: "Draft weekly release notes", agent: "release-notes", labels: ["content"], link: { label: "Doc", href: "https://docs.acme.dev/releases/weekly" } },
  { id: "k8", column: "done", title: "Tag 120 new support tickets", agent: "support-triage", labels: ["support"] },
  { id: "k9", column: "done", title: "Rotate the staging API keys", agent: "code-reviewer", labels: ["backend", "security"], link: { label: "#1287", href: "https://github.com/acme/storefront/pull/1287" } },
]

export { BOARD_TASKS }
