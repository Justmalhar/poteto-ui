import { ActivityIcon, GaugeIcon, KeyRoundIcon, MessageSquareHeartIcon, ScrollTextIcon, SettingsIcon, ShieldCheckIcon } from "lucide-react"
import type { DashboardSidebarSection } from "@/components/dashboard/dashboard-sidebar"
import type { RatingRow } from "@/components/dashboard/rating-distribution"
import type { TrendPoint } from "@/components/dashboard/trend-chart"

type FeedbackTurn = { role: "user" | "assistant"; text: string }

type FeedbackEntry = {
  id: string
  user: { name: string; initials: string }
  /** 1 to 5 stars. */
  rating: number
  /** What the person wrote with their rating. */
  comment: string
  surface: string
  /** Theme id the comment was filed under, if any. */
  theme?: string
  /** Relative time as a fixed string, such as "12m ago". */
  time: string
  conversation: { id: string; title: string; turns: FeedbackTurn[]; /** Index of the assistant turn that was rated. */ rated: number }
}

type ComplaintTheme = { id: string; label: string; count: number; /** Change against the previous period, as a fraction. */ delta: number; quotes: string[] }

type FeedbackAnalyticsData = {
  /** Share of ratings at 4 or 5 stars. */
  csat: number
  csatDelta: number
  thumbsUp: number
  thumbsDelta: number
  reports: number
  reportsDelta: number
  /** Median hours from a report to its fix. */
  resolutionHours: number
  resolutionDelta: number
  /** Low ratings per day, with the previous period for comparison. */
  trend: TrendPoint[]
  ratings: RatingRow[]
  themes: ComplaintTheme[]
  feed: FeedbackEntry[]
}

const FEEDBACK_SECTIONS: DashboardSidebarSection[] = [
  {
    id: "monitor",
    items: [
      { id: "logs", label: "Logs", icon: ScrollTextIcon },
      { id: "runs", label: "Agent runs", icon: ActivityIcon, count: 128 },
      { id: "feedback", label: "Feedback", icon: MessageSquareHeartIcon, count: 9 },
      { id: "guardrails", label: "Guardrails", icon: ShieldCheckIcon },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "usage", label: "Usage", icon: GaugeIcon },
      { id: "keys", label: "API keys", icon: KeyRoundIcon, count: 4 },
      { id: "settings", label: "Settings", icon: SettingsIcon },
    ],
  },
]

const dayLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const END = Date.UTC(2026, 11, 20)
const DAYS = Array.from({ length: 30 }, (_, i) => dayLabel.format(new Date(END - (29 - i) * 86_400_000)))
const wave = (i: number, salt: number) => Math.sin(i * 12.9898 + salt * 78.233)

/** Low ratings a day: a weekly rhythm, a bump on `spikeAt` and noise from a seeded wave. */
function lowRatings(base: number, spikeAt: number, spike: number): TrendPoint[] {
  return DAYS.map((label, i) => {
    const weekday = (i + 2) % 7 >= 5 ? 0.7 : 1
    const bump = spike * Math.exp(-((i - spikeAt) ** 2) / 6)
    return {
      label,
      value: Math.round((base + bump) * weekday * (1 + 0.12 * wave(i, 1))),
      previous: Math.round(base * 1.12 * weekday * (1 + 0.12 * wave(i, 2))),
    }
  })
}

const THEMES: ComplaintTheme[] = [
  {
    id: "facts",
    label: "Wrong or made-up facts",
    count: 214,
    delta: 0.18,
    quotes: ["It quoted a refund policy we have never had.", "The citation link goes to a page that does not say that."],
  },
  {
    id: "instructions",
    label: "Ignored instructions",
    count: 167,
    delta: -0.06,
    quotes: ["I asked for three bullet points and got four paragraphs.", "Told it to answer in Spanish, it switched back to English."],
  },
  {
    id: "slow",
    label: "Too slow",
    count: 121,
    delta: 0.31,
    quotes: ["Took almost a minute to start answering.", "The agent sat on Searching for ages."],
  },
  {
    id: "context",
    label: "Lost track of the conversation",
    count: 88,
    delta: -0.12,
    quotes: ["Forgot the file I uploaded two messages ago.", "Asked me for my order number again."],
  },
  {
    id: "refusal",
    label: "Refused a fair request",
    count: 54,
    delta: 0.04,
    quotes: ["Would not summarise a public news article.", "Said it could not help with a normal SQL question."],
  },
]

const turns = (question: string, answer: string, follow?: [string, string]): FeedbackTurn[] => [
  { role: "user", text: question },
  { role: "assistant", text: answer },
  ...(follow ? [{ role: "user" as const, text: follow[0] }, { role: "assistant" as const, text: follow[1] }] : []),
]

const FEED: FeedbackEntry[] = [
  {
    id: "fb-901",
    user: { name: "Dana Whitfield", initials: "DW" },
    rating: 1,
    comment: "It quoted a refund policy we have never had and a customer is now asking us to honour it.",
    surface: "Support",
    theme: "facts",
    time: "6m ago",
    conversation: {
      id: "conv_8f21",
      title: "Refund window for annual plans",
      rated: 1,
      turns: turns(
        "Can I get a refund on an annual plan after 45 days?",
        "Yes. Annual plans can be refunded in full within 60 days of purchase, no questions asked. Go to Billing and choose Request refund.",
      ),
    },
  },
  {
    id: "fb-900",
    user: { name: "Marco Bellini", initials: "MB" },
    rating: 5,
    comment: "Found the exact clause in a 90 page contract in seconds. This is why we pay for it.",
    surface: "Search",
    time: "14m ago",
    conversation: {
      id: "conv_8f1c",
      title: "Termination clause in the Northwind MSA",
      rated: 1,
      turns: turns(
        "Where does the Northwind MSA say we can terminate for convenience?",
        "Section 14.2, on page 61. Either party can terminate for convenience with 90 days written notice; fees for the notice period stay payable.",
      ),
    },
  },
  {
    id: "fb-899",
    user: { name: "Aiko Tanaka", initials: "AT" },
    rating: 2,
    comment: "Asked for three bullet points and got four paragraphs. Twice.",
    surface: "Chat",
    theme: "instructions",
    time: "31m ago",
    conversation: {
      id: "conv_8f0a",
      title: "Summary of the Q4 planning doc",
      rated: 3,
      turns: turns(
        "Summarise the attached Q4 plan in three bullet points.",
        "The Q4 plan focuses on three themes. First, the team wants to expand into two new regions...",
        ["Three bullet points please, not paragraphs.", "Of course. The plan has several moving parts worth unpacking in detail. To begin with, regional expansion..."],
      ),
    },
  },
  {
    id: "fb-898",
    user: { name: "Priya Raman", initials: "PR" },
    rating: 4,
    comment: "Good answer, but it took almost a minute before anything appeared.",
    surface: "Agents",
    theme: "slow",
    time: "1h ago",
    conversation: {
      id: "conv_8ef3",
      title: "Compare three CRM vendors",
      rated: 1,
      turns: turns(
        "Compare HubSpot, Pipedrive and Attio for a 12 person sales team.",
        "For a 12 person team: Pipedrive is the cheapest and simplest, HubSpot has the deepest marketing tools, and Attio is the most flexible data model. I would start with a Pipedrive trial.",
      ),
    },
  },
  {
    id: "fb-897",
    user: { name: "Tom Okonkwo", initials: "TO" },
    rating: 2,
    comment: "Forgot the spreadsheet I uploaded two messages ago and asked me for it again.",
    surface: "Chat",
    theme: "context",
    time: "2h ago",
    conversation: {
      id: "conv_8ed9",
      title: "Clean up the March leads sheet",
      rated: 3,
      turns: turns(
        "Here is the March leads sheet. Remove duplicates by email.",
        "Done. I found 42 duplicates and kept the most recent row for each email.",
        ["Now sort it by deal size.", "Could you upload the spreadsheet you would like me to sort?"],
      ),
    },
  },
  {
    id: "fb-896",
    user: { name: "Lena Fischer", initials: "LF" },
    rating: 5,
    comment: "Explained the failing migration better than our own docs do.",
    surface: "Search",
    time: "3h ago",
    conversation: {
      id: "conv_8ec4",
      title: "Why the users migration fails",
      rated: 1,
      turns: turns(
        "Why does migration 0042 fail on staging?",
        "It adds a NOT NULL column without a default, and staging already has 1,204 rows. Add a default or backfill the column first, then set NOT NULL.",
      ),
    },
  },
  {
    id: "fb-895",
    user: { name: "Sam Rivera", initials: "SR" },
    rating: 1,
    comment: "Refused to summarise a public news article. Not sure what it thought was unsafe.",
    surface: "Chat",
    theme: "refusal",
    time: "5h ago",
    conversation: {
      id: "conv_8eb0",
      title: "Summary of a news article",
      rated: 1,
      turns: turns("Summarise this article about the new EU battery rules.", "I am not able to help with that request."),
    },
  },
]

const FEEDBACK_ANALYTICS: FeedbackAnalyticsData = {
  csat: 0.842,
  csatDelta: 0.021,
  thumbsUp: 0.886,
  thumbsDelta: 0.012,
  reports: 37,
  reportsDelta: -0.14,
  resolutionHours: 4.2,
  resolutionDelta: -0.08,
  trend: lowRatings(62, 21, 46),
  ratings: [
    { label: "Chat", counts: [38, 41, 96, 288, 742] },
    { label: "Search", counts: [52, 60, 118, 214, 301] },
    { label: "Agents", counts: [61, 44, 72, 131, 226] },
    { label: "Support", counts: [44, 29, 58, 162, 270] },
  ],
  themes: THEMES,
  feed: FEED,
}

/** The week a new model shipped: more low ratings, more reports, slower fixes. */
const FEEDBACK_ANALYTICS_LAUNCH: FeedbackAnalyticsData = {
  ...FEEDBACK_ANALYTICS,
  csat: 0.713,
  csatDelta: -0.094,
  thumbsUp: 0.792,
  thumbsDelta: -0.061,
  reports: 118,
  reportsDelta: 0.86,
  resolutionHours: 9.6,
  resolutionDelta: 0.41,
  trend: lowRatings(70, 26, 120),
  ratings: [
    { label: "Chat", counts: [121, 96, 140, 260, 512] },
    { label: "Search", counts: [88, 74, 120, 190, 240] },
    { label: "Agents", counts: [140, 92, 88, 110, 160] },
    { label: "Support", counts: [96, 51, 70, 140, 210] },
  ],
  themes: [...THEMES].map((t) => (t.id === "slow" ? { ...t, count: 388, delta: 2.2 } : t.id === "facts" ? { ...t, count: 301, delta: 0.41 } : t)).sort((a, b) => b.count - a.count),
}

export { FEEDBACK_ANALYTICS, FEEDBACK_ANALYTICS_LAUNCH, FEEDBACK_SECTIONS }
export type { ComplaintTheme, FeedbackAnalyticsData, FeedbackEntry, FeedbackTurn }
