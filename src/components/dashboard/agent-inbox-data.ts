import type { InboxItem } from "@/components/dashboard/agent-inbox"

const INBOX_ITEMS: InboxItem[] = [
  {
    id: "t_481",
    title: "Refund policy reply for ticket 48213",
    agent: "support-triage",
    time: "2m",
    status: "review",
    summary: "Drafted a reply offering store credit instead of a refund. The order is 41 days old, past the 30 day window.",
    detail: "Touches 1 Zendesk ticket. Internal note only until approved.",
  },
  {
    id: "t_479",
    title: "Bump storefront to Next 16.2",
    agent: "code-reviewer",
    time: "9m",
    status: "review",
    summary: "Opened a pull request that updates 3 packages and fixes 2 deprecated cache calls. All 214 tests pass.",
    detail: "acme/storefront #1291",
  },
  {
    id: "t_477",
    title: "Summarize EU AI Act obligations",
    agent: "research-assistant",
    time: "14m",
    status: "running",
    summary: "Reading 8 sources. 5 of 8 fetched, writing the second section.",
  },
  {
    id: "t_474",
    title: "Create bill for Kontor GmbH",
    agent: "invoice-extractor",
    time: "22m",
    status: "failed",
    summary: "QuickBooks rejected the bill because the vendor does not exist yet.",
    detail: "Retry creates the vendor first, then the bill for EUR 1,840.50.",
  },
  {
    id: "t_470",
    title: "Weekly release notes draft",
    agent: "release-notes",
    time: "38m",
    status: "review",
    summary: "Grouped 38 merged pull requests into 4 sections and flagged 2 breaking changes.",
    detail: "Will post to #releases once approved.",
  },
  {
    id: "t_466",
    title: "Triage nightly eval regressions",
    agent: "research-assistant",
    time: "1h",
    status: "failed",
    summary: "Timed out after 30s waiting for the eval store to respond.",
  },
  {
    id: "t_461",
    title: "Tag 120 new support tickets",
    agent: "support-triage",
    time: "2h",
    status: "done",
    summary: "Tagged 120 tickets. 7 were routed to billing and 2 escalated.",
    outcome: "Approved",
  },
]

export { INBOX_ITEMS }
