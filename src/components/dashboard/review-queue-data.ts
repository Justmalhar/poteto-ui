import type { ReviewItem } from "@/components/dashboard/review-queue"

export const REVIEW_ITEMS: ReviewItem[] = [
  {
    id: "q1",
    title: "Refund $640 to Sam Rivera",
    agent: "Triage agent",
    risk: 92,
    reason: "Over the $500 auto-refund limit",
    preview: { type: "message", to: "sam@rivera.dev", text: "Hi Sam, you were charged twice on 3 March. We have refunded $640.00 and it should land in 5 to 10 days." },
  },
  {
    id: "q2",
    title: "Drop the legacy_sessions table",
    agent: "Coding agent",
    risk: 88,
    reason: "Irreversible schema change",
    preview: {
      type: "diff",
      file: "migrations/0142_drop_legacy_sessions.sql",
      lines: ["-- Sessions moved to Redis in 0139", "+DROP TABLE IF EXISTS legacy_sessions;", "+DROP INDEX IF EXISTS legacy_sessions_user_idx;"],
    },
  },
  {
    id: "q3",
    title: "Post launch summary to #general",
    agent: "Research agent",
    risk: 54,
    reason: "Visible to 1,200 people",
    preview: { type: "message", to: "#general", text: "Pricing page v3 is live. Conversion on the Pro plan is up 8% in the first 48 hours, details in the thread." },
  },
  {
    id: "q4",
    title: "Raise the retry limit for webhooks",
    agent: "Coding agent",
    risk: 31,
    preview: {
      type: "diff",
      file: "src/webhooks/config.ts",
      lines: [" export const webhookConfig = {", "-  maxRetries: 3,", "+  maxRetries: 5,", "+  backoffMs: 2000,", " }"],
    },
  },
  {
    id: "q5",
    title: "Tag 14 tickets as duplicates",
    agent: "Triage agent",
    risk: 12,
    preview: { type: "message", to: "Support inbox", text: "Tagging tickets 2290 to 2303 as duplicates of 2289, all about the March double charge." },
  },
]
