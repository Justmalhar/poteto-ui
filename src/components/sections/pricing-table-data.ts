export type ComparePlan = {
  id: string
  name: string
  price: string
  unit?: string
  cta: string
  href?: string
  recommended?: boolean
}

// true draws a check, false a dash, a string prints as is.
export type CompareValue = boolean | string

export type CompareRow = { feature: string; hint?: string; values: Record<string, CompareValue> }

export type CompareGroup = { title: string; rows: CompareRow[] }

export const COMPARE_PLANS: ComparePlan[] = [
  { id: "free", name: "Free", price: "$0", unit: "forever", cta: "Start free" },
  { id: "plus", name: "Plus", price: "$20", unit: "a month", cta: "Get Plus", recommended: true },
  { id: "team", name: "Team", price: "$30", unit: "per seat a month", cta: "Start trial" },
  { id: "enterprise", name: "Enterprise", price: "Custom", unit: "billed yearly", cta: "Talk to sales" },
]

export const COMPARE_GROUPS: CompareGroup[] = [
  {
    title: "Models",
    rows: [
      { feature: "Poteto Swift", hint: "The fast model for everyday questions and drafts.", values: { free: true, plus: true, team: true, enterprise: true } },
      { feature: "Poteto Deep", hint: "Thinks before it answers, for analysis, code and long documents.", values: { free: false, plus: true, team: true, enterprise: true } },
      { feature: "Context window", hint: "How much of a conversation and its files the model can read at once.", values: { free: "32K tokens", plus: "200K tokens", team: "200K tokens", enterprise: "1M tokens" } },
      { feature: "Deep reasoning runs", values: { free: false, plus: "100 a week", team: "Unlimited", enterprise: "Unlimited" } },
    ],
  },
  {
    title: "Workspace",
    rows: [
      { feature: "Messages", values: { free: "40 a day", plus: "Unlimited", team: "Unlimited", enterprise: "Unlimited" } },
      { feature: "Projects", hint: "Folders of chats that share files and instructions.", values: { free: "3", plus: "Unlimited", team: "Unlimited", enterprise: "Unlimited" } },
      { feature: "Shared projects", values: { free: false, plus: false, team: true, enterprise: true } },
      { feature: "Memory", hint: "Facts Poteto keeps between chats. You can view and delete each one.", values: { free: false, plus: true, team: true, enterprise: true } },
      { feature: "File uploads", values: { free: "5 a day", plus: "Unlimited", team: "Unlimited", enterprise: "Unlimited" } },
    ],
  },
  {
    title: "Tools",
    rows: [
      { feature: "Web search with sources", values: { free: true, plus: true, team: true, enterprise: true } },
      { feature: "Code interpreter", hint: "Runs Python in a sandbox to analyse data and draw charts.", values: { free: false, plus: true, team: true, enterprise: true } },
      { feature: "Connectors", hint: "Read access to Drive, Notion, GitHub and other workspaces.", values: { free: false, plus: "5", team: "Unlimited", enterprise: "Unlimited and custom" } },
      { feature: "Scheduled tasks", values: { free: false, plus: true, team: true, enterprise: true } },
    ],
  },
  {
    title: "Security and admin",
    rows: [
      { feature: "Chats used for training", hint: "Whether your conversations can improve future models.", values: { free: "Opt out", plus: "Opt out", team: "Never", enterprise: "Never" } },
      { feature: "SSO", values: { free: false, plus: false, team: true, enterprise: true } },
      { feature: "SCIM provisioning", values: { free: false, plus: false, team: false, enterprise: true } },
      { feature: "Audit log", values: { free: false, plus: false, team: "30 days", enterprise: "Unlimited" } },
      { feature: "Data residency", hint: "Keep chats and files stored in the US, EU or Japan.", values: { free: false, plus: false, team: false, enterprise: true } },
    ],
  },
  {
    title: "Support",
    rows: [
      { feature: "Help center", values: { free: true, plus: true, team: true, enterprise: true } },
      { feature: "Email support", values: { free: false, plus: true, team: true, enterprise: true } },
      { feature: "Response time", values: { free: false, plus: "2 days", team: "1 day", enterprise: "1 hour" } },
      { feature: "Account manager", values: { free: false, plus: false, team: false, enterprise: true } },
    ],
  },
]

export const API_PLANS: ComparePlan[] = [
  { id: "build", name: "Build", price: "Pay as you go", cta: "Get a key" },
  { id: "scale", name: "Scale", price: "$500", unit: "monthly commit", cta: "Upgrade", recommended: true },
  { id: "reserved", name: "Reserved", price: "Custom", unit: "yearly contract", cta: "Contact us" },
]

export const API_GROUPS: CompareGroup[] = [
  {
    title: "Limits",
    rows: [
      { feature: "Requests a minute", values: { build: "500", scale: "5,000", reserved: "Custom" } },
      { feature: "Tokens a minute", hint: "Input and output tokens counted together, per model.", values: { build: "200K", scale: "2M", reserved: "Custom" } },
      { feature: "Batch jobs", hint: "Half price, results within 24 hours.", values: { build: true, scale: true, reserved: true } },
      { feature: "Reserved throughput", values: { build: false, scale: false, reserved: true } },
    ],
  },
  {
    title: "Platform",
    rows: [
      { feature: "Prompt caching", values: { build: true, scale: true, reserved: true } },
      { feature: "Fine tuning", values: { build: false, scale: true, reserved: true } },
      { feature: "Usage dashboard", values: { build: true, scale: true, reserved: true } },
      { feature: "Zero data retention", hint: "Requests are processed in memory and never written to disk.", values: { build: false, scale: false, reserved: true } },
    ],
  },
  {
    title: "Support",
    rows: [
      { feature: "Uptime SLA", values: { build: false, scale: "99.9%", reserved: "99.95%" } },
      { feature: "Support channel", values: { build: "Forum", scale: "Email", reserved: "Shared Slack" } },
    ],
  },
]
