type SavedPrompt = {
  id: string
  title: string
  category: string
  description: string
  /** Prompt text. Words in double braces, like {{topic}}, become fields. */
  body: string
  /** Display text such as "Edited 2 days ago". */
  updated: string
  uses: number
}

const CATEGORIES = ["Writing", "Code", "Research", "Support", "Data"]

const PROMPTS: SavedPrompt[] = [
  {
    id: "launch-email",
    title: "Launch announcement email",
    category: "Writing",
    description: "A short launch email that leads with what changed for the reader.",
    body: "Write a launch email for {{product}} aimed at {{audience}}.\n\nLead with the one change they will notice first: {{headline_change}}. Keep it under 150 words, use a {{tone}} tone, and end with a single call to action that links to the changelog.",
    updated: "Edited 2 days ago",
    uses: 41,
  },
  {
    id: "code-review",
    title: "Review a pull request",
    category: "Code",
    description: "Finds bugs and risky changes first, style last.",
    body: "Review this {{language}} change as a senior engineer.\n\nList real bugs and security risks first, then anything that will be hard to maintain, then style. Quote the line for each point and suggest the fix.\n\n{{diff}}",
    updated: "Edited yesterday",
    uses: 87,
  },
  {
    id: "lit-review",
    title: "Summarize papers on a topic",
    category: "Research",
    description: "A cited overview of what the sources agree and disagree on.",
    body: "Summarize recent research on {{topic}} for {{reader}}.\n\nGroup findings into where sources agree, where they disagree, and open questions. Cite each claim. Stop at {{length}} words.",
    updated: "Edited last week",
    uses: 23,
  },
  {
    id: "refund-reply",
    title: "Reply to a refund request",
    category: "Support",
    description: "Kind, clear and inside policy, with one next step.",
    body: "Write a reply to {{customer_name}}, who asked for a refund on day {{days_since_purchase}} of their {{plan}} plan.\n\nOur policy allows refunds within 30 days. Be warm and direct, explain what we can do, and end with one next step.",
    updated: "Edited 3 days ago",
    uses: 64,
  },
  {
    id: "sql-explain",
    title: "Explain a slow query",
    category: "Data",
    description: "Reads a query plan and proposes the index that fixes it.",
    body: "This {{database}} query takes {{duration}}. Explain the plan in plain words, name the step that costs the most, and propose one index or rewrite.\n\n{{query}}",
    updated: "Edited 2 weeks ago",
    uses: 18,
  },
  {
    id: "meeting-notes",
    title: "Turn notes into a recap",
    category: "Writing",
    description: "Decisions, owners and dates from messy meeting notes.",
    body: "Turn these notes from the {{meeting}} meeting into a recap with three parts: decisions, action items with an owner and a date, and open questions.\n\n{{notes}}",
    updated: "Edited 3 weeks ago",
    uses: 52,
  },
  {
    id: "test-cases",
    title: "Write test cases",
    category: "Code",
    description: "Edge cases first, in the framework you already use.",
    body: "Write {{framework}} tests for the function below. Cover the happy path, empty and huge inputs, and every branch.\n\n{{code}}",
    updated: "Edited last month",
    uses: 30,
  },
]

const VAR_RE = /\{\{\s*([\w ]+?)\s*\}\}/g

/** Field names in the order they first appear, without repeats. */
function parseVariables(body: string) {
  return [...new Set(Array.from(body.matchAll(VAR_RE), (m) => m[1]))]
}

/** Splits the body into text and field parts so the preview can mark each field. */
function splitPrompt(body: string) {
  const parts: ({ kind: "text"; text: string } | { kind: "var"; name: string })[] = []
  let last = 0
  for (const m of body.matchAll(VAR_RE)) {
    if (m.index > last) parts.push({ kind: "text", text: body.slice(last, m.index) })
    parts.push({ kind: "var", name: m[1] })
    last = m.index + m[0].length
  }
  if (last < body.length) parts.push({ kind: "text", text: body.slice(last) })
  return parts
}

function fillPrompt(body: string, values: Record<string, string>) {
  return body.replace(VAR_RE, (whole, name: string) => values[name]?.trim() || whole)
}

const fieldLabel = (name: string) => name.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())

/** Fields that usually hold a block of text get a textarea. */
const isLong = (name: string) => /(diff|code|query|notes|text|draft|context)$/.test(name)

export { CATEGORIES, PROMPTS, fieldLabel, fillPrompt, isLong, parseVariables, splitPrompt }
export type { SavedPrompt }
