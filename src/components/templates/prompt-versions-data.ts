import type { DiffLine } from "@/components/ai/code-diff"

type PromptAuthor = { name: string; initials: string }

type PromptEval = {
  /** Share of eval cases graded correct, from 0 to 1. */
  score: number
  passRate: number
  /** Median latency in milliseconds. */
  latency: number
  /** US dollars per 1,000 runs. */
  costPer1k: number
}

type PromptVersion = {
  id: string
  n: number
  author: PromptAuthor
  /** A fixed display string, such as "Dec 19, 2026". */
  date: string
  message: string
  text: string
  eval: PromptEval
}

type ManagedPrompt = {
  id: string
  name: string
  /** The file name shown on the diff, such as "support-triage.prompt". */
  file: string
  description: string
  /** Oldest first. */
  versions: PromptVersion[]
  productionId: string
  sample: string
  /** Scripted test replies keyed by version number; a version uses the closest key at or below it. */
  replies: Record<number, string>
}

const ada: PromptAuthor = { name: "Ada Okafor", initials: "AO" }
const rin: PromptAuthor = { name: "Rin Takahashi", initials: "RT" }
const sam: PromptAuthor = { name: "Sam Patel", initials: "SP" }
const lena: PromptAuthor = { name: "Lena Fischer", initials: "LF" }

const TRIAGE_HEAD = "You triage support tickets for Field Supply Co.\nRead the ticket and reply with JSON only."
const TRIAGE_CATEGORIES = "Categories: billing, shipping, product, account."
const TRIAGE_PRIORITY = "Priority:\n- high when the customer mentions a deadline or a gift\n- high when an order arrived damaged\n- normal for everything else"
const TRIAGE_REFUND = "Never promise a refund. Set needs_human to true instead."

const SUPPORT_TRIAGE: ManagedPrompt = {
  id: "support-triage",
  name: "Support triage",
  file: "support-triage.prompt",
  description: "Labels each incoming ticket before an agent picks it up",
  productionId: "st5",
  sample: "Order #48213 arrived with a cracked lid on the thermos. It's a gift for Friday, can you send a new one?",
  versions: [
    {
      id: "st1",
      n: 1,
      author: ada,
      date: "Nov 28, 2026",
      message: "First draft",
      text: "You triage support tickets for Field Supply Co.\nReply with the category and a priority.",
      eval: { score: 0.62, passRate: 0.55, latency: 980, costPer1k: 0.18 },
    },
    {
      id: "st2",
      n: 2,
      author: rin,
      date: "Dec 2, 2026",
      message: "Ask for JSON output",
      text: `${TRIAGE_HEAD}\nKeys: category, priority.\n\n${TRIAGE_CATEGORIES}`,
      eval: { score: 0.71, passRate: 0.66, latency: 1020, costPer1k: 0.2 },
    },
    {
      id: "st3",
      n: 3,
      author: ada,
      date: "Dec 5, 2026",
      message: "Add priority rules",
      text: `${TRIAGE_HEAD}\nKeys: category, priority.\n\n${TRIAGE_CATEGORIES}\n\n${TRIAGE_PRIORITY}`,
      eval: { score: 0.8, passRate: 0.76, latency: 1080, costPer1k: 0.22 },
    },
    {
      id: "st4",
      n: 4,
      author: sam,
      date: "Dec 9, 2026",
      message: "Add a one line summary",
      text: `${TRIAGE_HEAD}\nKeys: category, priority, summary.\n\n${TRIAGE_CATEGORIES}\n\n${TRIAGE_PRIORITY}\n\nWrite the summary in under 15 words.`,
      eval: { score: 0.84, passRate: 0.81, latency: 1150, costPer1k: 0.25 },
    },
    {
      id: "st5",
      n: 5,
      author: lena,
      date: "Dec 12, 2026",
      message: "Hand refunds to a person",
      text: `${TRIAGE_HEAD}\nKeys: category, priority, summary, needs_human.\n\n${TRIAGE_CATEGORIES}\n\n${TRIAGE_PRIORITY}\n\nWrite the summary in under 15 words.\n${TRIAGE_REFUND}`,
      eval: { score: 0.89, passRate: 0.87, latency: 1190, costPer1k: 0.27 },
    },
    {
      id: "st6",
      n: 6,
      author: rin,
      date: "Dec 16, 2026",
      message: "Shorten the instructions",
      text: `${TRIAGE_HEAD}\nKeys: category, priority, summary, needs_human.\n\n${TRIAGE_CATEGORIES}\nPriority is high for deadlines, otherwise normal.\n\nKeep the summary short.\n${TRIAGE_REFUND}`,
      eval: { score: 0.85, passRate: 0.82, latency: 1010, costPer1k: 0.21 },
    },
    {
      id: "st7",
      n: 7,
      author: ada,
      date: "Dec 19, 2026",
      message: "Restore priority rules, add an example",
      text: `${TRIAGE_HEAD}\nKeys: category, priority, summary, needs_human.\n\n${TRIAGE_CATEGORIES}\n\n${TRIAGE_PRIORITY}\n\nWrite the summary in under 15 words.\n${TRIAGE_REFUND}\n\nExample:\n{"category": "billing", "priority": "normal",\n "summary": "Charged twice for one order", "needs_human": true}`,
      eval: { score: 0.93, passRate: 0.91, latency: 1260, costPer1k: 0.31 },
    },
  ],
  replies: {
    1: "Category: shipping. Priority: high.",
    2: '{"category": "shipping", "priority": "normal"}',
    3: '{"category": "shipping", "priority": "high"}',
    4: '{"category": "shipping", "priority": "high", "summary": "Cracked thermos lid, gift needed by Friday"}',
    5: '{"category": "shipping", "priority": "high", "summary": "Cracked thermos lid, gift needed by Friday", "needs_human": false}',
    6: '{"category": "shipping", "priority": "normal", "summary": "Thermos lid cracked in transit, customer would like a new one sent", "needs_human": false}',
    7: '{"category": "shipping", "priority": "high", "summary": "Cracked thermos lid, gift needed by Friday", "needs_human": false}',
  },
}

const REFUND_HEAD = "You write replies to customers who ask for a refund.\nBe warm, brief and specific."

const REFUND_REPLY: ManagedPrompt = {
  id: "refund-reply",
  name: "Refund reply",
  file: "refund-reply.prompt",
  description: "Drafts the customer reply once a person approves a refund",
  productionId: "rr3",
  sample: "I was charged twice for order #51007. Can I get the extra $49 back?",
  versions: [
    {
      id: "rr1",
      n: 1,
      author: lena,
      date: "Dec 3, 2026",
      message: "First draft",
      text: `${REFUND_HEAD}`,
      eval: { score: 0.78, passRate: 0.74, latency: 1320, costPer1k: 0.34 },
    },
    {
      id: "rr2",
      n: 2,
      author: sam,
      date: "Dec 8, 2026",
      message: "Name the amount and the date",
      text: `${REFUND_HEAD}\n\nAlways state the refund amount.\nSay it reaches the card in 3 to 5 business days.`,
      eval: { score: 0.83, passRate: 0.8, latency: 1340, costPer1k: 0.35 },
    },
    {
      id: "rr3",
      n: 3,
      author: lena,
      date: "Dec 14, 2026",
      message: "Sign off as the support team",
      text: `${REFUND_HEAD}\n\nAlways state the refund amount.\nSay it reaches the card in 3 to 5 business days.\nSign off as "The Field Supply team".`,
      eval: { score: 0.86, passRate: 0.84, latency: 1360, costPer1k: 0.36 },
    },
  ],
  replies: {
    1: "Sorry about that! We'll sort out your refund soon.",
    2: "Sorry about the double charge on order #51007. We've refunded the extra $49.00, and it reaches your card in 3 to 5 business days.",
    3: "Sorry about the double charge on order #51007. We've refunded the extra $49.00, and it reaches your card in 3 to 5 business days.\n\nThe Field Supply team",
  },
}

const NOTES_HEAD = "Turn the merged pull requests below into release notes.\nGroup them under New, Improved and Fixed."

const RELEASE_NOTES: ManagedPrompt = {
  id: "release-notes",
  name: "Release notes",
  file: "release-notes.prompt",
  description: "Writes the weekly changelog from merged pull requests",
  productionId: "rn2",
  sample: "#812 Add dark mode to the dashboard\n#815 Fix CSV export dropping the last row\n#819 Speed up search by 40%",
  versions: [
    {
      id: "rn1",
      n: 1,
      author: sam,
      date: "Nov 30, 2026",
      message: "First draft",
      text: NOTES_HEAD,
      eval: { score: 0.7, passRate: 0.64, latency: 1680, costPer1k: 0.52 },
    },
    {
      id: "rn2",
      n: 2,
      author: rin,
      date: "Dec 6, 2026",
      message: "Write for customers, not engineers",
      text: `${NOTES_HEAD}\n\nWrite for customers. Leave out pull request numbers.\nOne line per change, starting with a verb.`,
      eval: { score: 0.76, passRate: 0.71, latency: 1650, costPer1k: 0.5 },
    },
    {
      id: "rn3",
      n: 3,
      author: sam,
      date: "Dec 11, 2026",
      message: "Add a summary paragraph",
      text: `${NOTES_HEAD}\n\nStart with a short paragraph on the theme of the week.\nWrite for customers. Leave out pull request numbers.`,
      eval: { score: 0.74, passRate: 0.69, latency: 1920, costPer1k: 0.61 },
    },
    {
      id: "rn4",
      n: 4,
      author: ada,
      date: "Dec 17, 2026",
      message: "Keep one line per change",
      text: `${NOTES_HEAD}\n\nStart with one sentence on the theme of the week.\nWrite for customers. Leave out pull request numbers.\nOne line per change, starting with a verb.`,
      eval: { score: 0.81, passRate: 0.77, latency: 1710, costPer1k: 0.54 },
    },
  ],
  replies: {
    1: "New\n- #812 Add dark mode to the dashboard\n\nImproved\n- #819 Speed up search by 40%\n\nFixed\n- #815 Fix CSV export dropping the last row",
    2: "New\n- Switch the dashboard to dark mode\n\nImproved\n- Search answers 40% faster\n\nFixed\n- CSV exports keep their last row",
    4: "A faster, easier on the eyes week.\n\nNew\n- Switch the dashboard to dark mode\n\nImproved\n- Search answers 40% faster\n\nFixed\n- CSV exports keep their last row",
  },
}

const PROMPTS: ManagedPrompt[] = [SUPPORT_TRIAGE, REFUND_REPLY, RELEASE_NOTES]

/** A version regresses when it scores below the version before it. */
function previousOf(prompt: ManagedPrompt, version: PromptVersion) {
  return prompt.versions[prompt.versions.indexOf(version) - 1]
}

const isRegression = (prompt: ManagedPrompt, version: PromptVersion) => {
  const prev = previousOf(prompt, version)
  return !!prev && version.eval.score < prev.eval.score
}

function replyFor(prompt: ManagedPrompt, version: PromptVersion) {
  const keys = Object.keys(prompt.replies)
    .map(Number)
    .filter((k) => k <= version.n)
  return prompt.replies[Math.max(...keys)] ?? ""
}

/** A line diff from the longest common subsequence, enough for prompts of a few dozen lines. */
function diffLines(before: string, after: string): DiffLine[] {
  const a = before.split("\n")
  const b = after.split("\n")
  const lcs = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
  const out: DiffLine[] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      out.push({ type: "context", text: a[i++] })
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) out.push({ type: "removed", text: a[i++] })
    else out.push({ type: "added", text: b[j++] })
  }
  while (i < a.length) out.push({ type: "removed", text: a[i++] })
  while (j < b.length) out.push({ type: "added", text: b[j++] })
  return out
}

export { PROMPTS, diffLines, isRegression, previousOf, replyFor }
export type { ManagedPrompt, PromptAuthor, PromptEval, PromptVersion }
