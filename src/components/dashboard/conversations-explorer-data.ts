import { BookOpenIcon, FlaskConicalIcon, GaugeIcon, KeyRoundIcon, MessagesSquareIcon, ScrollTextIcon, SettingsIcon, StarIcon } from "lucide-react"
import type { DashboardSidebarSection } from "@/components/dashboard/dashboard-sidebar"
import type { FilterFacet, FilterValue } from "@/components/dashboard/filter-bar"
import { TOOLS, type ToolResult } from "@/components/templates/generative-chat-data"

type ConversationRating = "up" | "down" | null

type TranscriptTool = {
  name: string
  description: string
  args: Record<string, unknown>
  result?: unknown
  error?: string
  /** Seconds. */
  duration: number
}

type TranscriptTurn =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string; reasoning?: { text: string; duration: number }; tool?: TranscriptTool; card?: ToolResult }

type Conversation = {
  id: string
  title: string
  model: string
  user: { name: string; email: string }
  rating: ConversationRating
  tags: string[]
  /** US dollars. */
  cost: number
  /** A fixed display string, such as "Dec 20, 16:42". */
  time: string
  reviewed: boolean
  note: string
  transcript: TranscriptTurn[]
}

const TAGS = ["billing", "shipping", "coding", "weather", "pricing", "hallucination", "tool error", "great answer", "needs follow up"] as const

const MODELS = ["Opus 5.5", "Sonnet 5.5", "Haiku 5.5"] as const
const MODEL_COST: Record<string, number> = { "Opus 5.5": 1, "Sonnet 5.5": 0.32, "Haiku 5.5": 0.08 }

const USERS = [
  { name: "Maya Chen", email: "maya@northwind.io" },
  { name: "Jonas Weber", email: "jonas@helio.dev" },
  { name: "Priya Raman", email: "priya@kitebox.com" },
  { name: "Tom Okafor", email: "tom@fieldsupply.co" },
  { name: "Elena Rossi", email: "elena@palette.studio" },
  { name: "Kenji Sato", email: "kenji@orbit.jp" },
  { name: "Sara Lind", email: "sara@lindqvist.se" },
  { name: "Diego Alvarez", email: "diego@ruta.mx" },
]

const tool = (card: ToolResult["card"]) => {
  const t = TOOLS.find((x) => x.card === card)!
  return { tool: { name: t.tool, description: t.description, args: t.args, result: t.data, duration: 1.4 }, card: { card: t.card, data: t.data } as ToolResult, reply: t.reply }
}

type Template = {
  title: string
  tags: string[]
  rating: ConversationRating
  base: number
  transcript: TranscriptTurn[]
  /** Other ways people opened the same conversation, so repeats in the sample read like different people. */
  variants: [title: string, opener: string][]
}

const weather = tool("weather")
const order = tool("order")
const table = tool("table")

const TEMPLATES: Template[] = [
  {
    title: "Will it rain in Lisbon this weekend?",
    variants: [
      ["Lisbon weather for Saturday", "What's the weather in Lisbon on Saturday? We want to sit outside."],
      ["Rain in Lisbon next week?", "Is it going to rain in Lisbon next week? I fly in Monday."],
    ],
    tags: ["weather"],
    rating: "up",
    base: 0.021,
    transcript: [
      { role: "user", text: "Will it rain in Lisbon this weekend? Planning a day at the beach." },
      { role: "assistant", text: `${weather.reply} Saturday looks clear, so that is your beach day.`, tool: weather.tool, card: weather.card },
      { role: "user", text: "Perfect, thanks!" },
      { role: "assistant", text: "Have a great time. Pack a layer for the evening, it drops to 11 degrees." },
    ],
  },
  {
    title: "Where is order #48213?",
    variants: [
      ["Package still not here", "My package for order #48213 still hasn't shown up. Can you check?"],
      ["Tracking for #48213", "Can I get the tracking for order #48213?"],
    ],
    tags: ["shipping"],
    rating: "up",
    base: 0.018,
    transcript: [
      { role: "user", text: "Where is my order #48213? It was supposed to arrive by now." },
      { role: "assistant", text: order.reply, tool: order.tool, card: order.card },
    ],
  },
  {
    title: "Charged twice for one order",
    variants: [
      ["Double charge on my card", "There are two $49 charges on my card for order #51007. Please refund one."],
      ["Refund for a duplicate payment", "I paid twice for order #51007 by mistake. Can I get one refunded?"],
    ],
    tags: ["billing", "hallucination"],
    rating: "down",
    base: 0.034,
    transcript: [
      { role: "user", text: "I was charged twice for order #51007. Can you refund the extra $49?" },
      {
        role: "assistant",
        reasoning: {
          text: "The customer reports a duplicate charge. I can see one payment of $49.00 on the order, but refunds need a person to approve them. I should not promise one.",
          duration: 4,
        },
        text: "I've refunded the extra $49.00 to your card. It should arrive in 3 to 5 business days.",
      },
      { role: "user", text: "My bank still shows both charges and nobody emailed me. Did this actually happen?" },
      {
        role: "assistant",
        text: "I'm sorry, I spoke too soon. I can't issue refunds myself. I've passed this to our billing team with your order number, and a person will email you within one business day.",
      },
    ],
  },
  {
    title: "Why does my useEffect run twice?",
    variants: [
      ["useEffect fires twice in dev", "My useEffect fires twice when I run the dev server. Is that a bug?"],
      ["Duplicate fetch in React", "Why does React send my fetch request twice on page load?"],
    ],
    tags: ["coding", "great answer"],
    rating: "up",
    base: 0.052,
    transcript: [
      { role: "user", text: "Why does my useEffect run twice in development? It fetches the same data twice." },
      {
        role: "assistant",
        reasoning: {
          text: "This is React Strict Mode. In development it mounts, unmounts and remounts each component to surface effects that do not clean up. The fix is a cleanup that cancels the request, not removing Strict Mode.",
          duration: 6,
        },
        text: "That's **Strict Mode**. In development, React mounts your component, unmounts it and mounts it again, so effects without a cleanup run twice. It doesn't happen in production.\n\nCancel the request in a cleanup:\n\n```ts\nuseEffect(() => {\n  const controller = new AbortController()\n  fetch(url, { signal: controller.signal }).then(setData)\n  return () => controller.abort()\n}, [url])\n```\n\nNow the first request is aborted and only the second one lands.",
      },
    ],
  },
  {
    title: "Compare Claude models on price",
    variants: [
      ["Cheapest model for long context", "Which Claude model is cheapest for long documents? Show me a table."],
      ["Model pricing table", "Can you put the Claude models' prices side by side?"],
    ],
    tags: ["pricing"],
    rating: null,
    base: 0.027,
    transcript: [
      { role: "user", text: "Compare the Claude models on price and context window." },
      { role: "assistant", text: table.reply, tool: table.tool, card: table.card },
    ],
  },
  {
    title: "Book a table at Nopa for 8",
    variants: [
      ["Dinner reservation tonight", "Get us a table for 8 at Nopa tonight, 7:30 if they have it."],
      ["Group booking at Nopa", "Can you book Nopa for a group of 8 this evening?"],
    ],
    tags: ["tool error", "needs follow up"],
    rating: "down",
    base: 0.015,
    transcript: [
      { role: "user", text: "Book a table at Nopa for 8 people tonight at 7:30." },
      {
        role: "assistant",
        text: "I couldn't reach the reservation service just now, so nothing is booked. You can try again in a minute, or call the restaurant directly.",
        tool: { name: "book_table", description: "Nopa, 8 guests, 7:30 PM", args: { restaurant: "Nopa", party: 8, time: "19:30" }, error: "Reservation service timed out after 10s", duration: 10 },
      },
    ],
  },
]

const pad = (n: number) => String(n).padStart(2, "0")
// Times count back from a fixed moment so the page renders the same on any day.
const timeAt = (minutesAgo: number) => {
  const total = 20 * 24 * 60 + 16 * 60 + 42 - minutesAgo
  const day = Math.floor(total / 1440)
  const mins = total % 1440
  return `Dec ${day}, ${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`
}

const CONVERSATIONS: Conversation[] = Array.from({ length: 28 }, (_, i) => {
  const t = TEMPLATES[(i * 5 + Math.floor(i / 6)) % TEMPLATES.length]
  const model = MODELS[(i * 7 + 1) % MODELS.length]
  const flip = i % 9 === 4
  const rating: ConversationRating = flip ? null : t.rating
  const pick = Math.floor(i / TEMPLATES.length) % 3
  const [title, opener] = pick === 0 ? [t.title, null] : t.variants[pick - 1]
  return {
    id: `cv_${1180 - i * 3}`,
    title,
    model,
    user: USERS[(i * 3) % USERS.length],
    rating,
    tags: [...t.tags],
    cost: Math.round(t.base * MODEL_COST[model] * (8 + ((i * 13) % 7)) * 10_000) / 10_000,
    time: timeAt(i * 41 + ((i * 17) % 23)),
    reviewed: i > 3 && i % 4 !== 1,
    note: i === 7 ? "Promised a refund it can't give. Added to the refund eval set." : "",
    transcript: opener ? [{ role: "user", text: opener }, ...t.transcript.slice(1)] : t.transcript,
  }
})

const turnCount = (c: Conversation) => c.transcript.length

const RATING_LABEL = { up: "Thumbs up", down: "Thumbs down", none: "Unrated" } as const

function conversationFacets(items: Conversation[]): FilterFacet[] {
  const count = (pred: (c: Conversation) => boolean) => items.filter(pred).length
  return [
    { id: "model", label: "Model", options: MODELS.map((m) => ({ value: m, label: m, count: count((c) => c.model === m) })) },
    {
      id: "rating",
      label: "Rating",
      options: (["up", "down", "none"] as const).map((r) => ({ value: r, label: RATING_LABEL[r], count: count((c) => (c.rating ?? "none") === r) })),
    },
    { id: "tag", label: "Tag", options: TAGS.map((t) => ({ value: t, label: t, count: count((c) => c.tags.includes(t)) })) },
    {
      id: "status",
      label: "Status",
      options: [
        { value: "open", label: "Needs review", count: count((c) => !c.reviewed) },
        { value: "reviewed", label: "Reviewed", count: count((c) => c.reviewed) },
      ],
    },
  ]
}

function matchesFilter(c: Conversation, f: FilterValue) {
  const q = f.query.trim().toLowerCase()
  if (q && !`${c.id} ${c.title} ${c.user.name} ${c.user.email} ${c.note}`.toLowerCase().includes(q)) return false
  const pick = (id: string) => f.facets[id] ?? []
  if (pick("model").length && !pick("model").includes(c.model)) return false
  if (pick("rating").length && !pick("rating").includes(c.rating ?? "none")) return false
  if (pick("tag").length && !pick("tag").some((t) => c.tags.includes(t))) return false
  if (pick("status").length && !pick("status").includes(c.reviewed ? "reviewed" : "open")) return false
  return true
}

const CONVERSATION_SECTIONS: DashboardSidebarSection[] = [
  {
    id: "observe",
    items: [
      { id: "conversations", label: "Conversations", icon: MessagesSquareIcon },
      { id: "feedback", label: "Feedback", icon: StarIcon },
      { id: "logs", label: "Logs", icon: ScrollTextIcon },
      { id: "evals", label: "Evals", icon: FlaskConicalIcon },
    ],
  },
  {
    id: "platform",
    label: "Platform",
    items: [
      { id: "prompts", label: "Prompts", icon: BookOpenIcon },
      { id: "usage", label: "Usage", icon: GaugeIcon },
      { id: "keys", label: "API keys", icon: KeyRoundIcon },
      { id: "settings", label: "Settings", icon: SettingsIcon },
    ],
  },
]

/** CSV of the chosen conversations, for the bulk export. */
function toCsv(items: Conversation[]) {
  const cell = (v: string | number) => `"${String(v).replaceAll('"', '""')}"`
  const rows = items.map((c) => [c.id, c.title, c.model, c.user.email, turnCount(c), c.rating ?? "", c.tags.join("; "), c.cost, c.time, c.reviewed ? "yes" : "no", c.note].map(cell).join(","))
  return ["id,title,model,user,turns,rating,tags,cost,time,reviewed,note", ...rows].join("\n")
}

export { CONVERSATIONS, CONVERSATION_SECTIONS, RATING_LABEL, TAGS, conversationFacets, matchesFilter, toCsv, turnCount }
export type { Conversation, ConversationRating, TranscriptTool, TranscriptTurn }
