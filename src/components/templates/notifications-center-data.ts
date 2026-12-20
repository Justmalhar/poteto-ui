import { AtSignIcon, BotIcon, ReceiptIcon, ShieldCheckIcon, type LucideIcon } from "lucide-react"

type NotificationType = "run" | "approval" | "mention" | "billing"

type AppNotification = {
  id: string
  type: NotificationType
  title: string
  body: string
  /** Display text such as "12m" or "Mon". */
  time: string
  group: "Today" | "Earlier"
  read?: boolean
  /** Runs only: how the run ended. */
  outcome?: "ok" | "failed"
  /** Approvals only: the agent is waiting until someone answers. */
  pending?: boolean
}

type Channel = "inApp" | "email" | "push"
type NotificationSettings = { paused: boolean; types: Record<NotificationType, Record<Channel, boolean>> }

const TYPES: { id: NotificationType; label: string; short: string; description: string; icon: LucideIcon }[] = [
  { id: "run", label: "Agent runs", short: "Runs", description: "When a run finishes or fails", icon: BotIcon },
  { id: "approval", label: "Approvals", short: "Approvals", description: "When an agent waits for your OK", icon: ShieldCheckIcon },
  { id: "mention", label: "Mentions", short: "Mentions", description: "When someone mentions you in a chat or project", icon: AtSignIcon },
  { id: "billing", label: "Billing", short: "Billing", description: "Invoices, failed payments and usage limits", icon: ReceiptIcon },
]

const CHANNELS: { id: Channel; label: string }[] = [
  { id: "inApp", label: "In app" },
  { id: "email", label: "Email" },
  { id: "push", label: "Push" },
]

const NOTIFICATIONS: AppNotification[] = [
  {
    id: "n1",
    type: "approval",
    title: "Deploy agent wants to run a migration",
    body: "It will add an index to orders on production. The run is paused until someone approves.",
    time: "4m",
    group: "Today",
    pending: true,
  },
  {
    id: "n2",
    type: "run",
    title: "Research agent finished",
    body: "Competitor pricing brief is ready: 14 sources, 6 pages, 3 open questions.",
    time: "18m",
    group: "Today",
    outcome: "ok",
  },
  {
    id: "n3",
    type: "mention",
    title: "Kofi mentioned you in Q4 board update",
    body: "@Ada can you check the EMEA numbers before I send this to the board?",
    time: "1h",
    group: "Today",
  },
  {
    id: "n4",
    type: "run",
    title: "Invoice extractor failed",
    body: "Stopped at step 3 of 5: the vendor portal timed out. Nothing was written.",
    time: "2h",
    group: "Today",
    outcome: "failed",
  },
  {
    id: "n5",
    type: "billing",
    title: "You have used 82% of this cycle's credits",
    body: "At this pace you reach the limit around Dec 28. Agent runs pause at the limit.",
    time: "5h",
    group: "Today",
    read: true,
  },
  {
    id: "n6",
    type: "approval",
    title: "Support agent wants to issue a refund",
    body: "Refund of $120 to Jordan Lee, outside the 30 day window.",
    time: "Yesterday",
    group: "Earlier",
    read: true,
  },
  {
    id: "n7",
    type: "mention",
    title: "Lena replied to your comment",
    body: "Agreed, let's keep the interview quotes anonymous in the synthesis.",
    time: "Yesterday",
    group: "Earlier",
    read: true,
  },
  {
    id: "n8",
    type: "run",
    title: "Nightly eval suite passed",
    body: "212 of 214 cases passed. Two flaky cases were retried and passed.",
    time: "Mon",
    group: "Earlier",
    read: true,
    outcome: "ok",
  },
  {
    id: "n9",
    type: "billing",
    title: "Invoice INV-2412 is paid",
    body: "$20.00 charged to Visa ending in 4242.",
    time: "Dec 1",
    group: "Earlier",
    read: true,
  },
]

const SETTINGS: NotificationSettings = {
  paused: false,
  types: {
    run: { inApp: true, email: false, push: true },
    approval: { inApp: true, email: true, push: true },
    mention: { inApp: true, email: true, push: false },
    billing: { inApp: true, email: true, push: false },
  },
}

export { CHANNELS, NOTIFICATIONS, SETTINGS, TYPES }
export type { AppNotification, Channel, NotificationSettings, NotificationType }
