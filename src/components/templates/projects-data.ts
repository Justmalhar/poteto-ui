import type { ComposerAttachment } from "@/components/ai/attachments"

type ProjectChat = {
  id: string
  title: string
  /** First line of the opening message. */
  preview: string
  /** Display text such as "2 hours ago". */
  updated: string
  model?: string
}

type Project = {
  id: string
  name: string
  description: string
  /** Display text such as "Updated 2 days ago". */
  updated: string
  starred?: boolean
  instructions: string
  files: ComposerAttachment[]
  chats: ProjectChat[]
}

const MB = 1024 ** 2

/** Room for knowledge in each project. */
const KNOWLEDGE_LIMIT = 50 * MB

const PROJECTS: Project[] = [
  {
    id: "p1",
    name: "Q4 board update",
    description: "Draft the board memo from finance exports, the churn model and last quarter's deck.",
    updated: "Updated 2 hours ago",
    starred: true,
    instructions:
      "You help the finance team write the Q4 board memo. Keep a calm, factual tone. Lead every section with the number, then the reason. Cite the file a figure came from. Flag anything that moved more than 10% from Q3.",
    files: [
      { id: "f1", name: "Q4 revenue by region.xlsx", size: 2.4 * MB },
      { id: "f2", name: "Churn model notes.md", size: 38 * 1024 },
      { id: "f3", name: "Q3 board deck.pdf", size: 11.2 * MB },
    ],
    chats: [
      { id: "c1", title: "Explain the EMEA dip", preview: "Why did EMEA revenue fall in November when pipeline grew?", updated: "2 hours ago" },
      { id: "c2", title: "Draft the opening summary", preview: "Write a 150 word summary for the top of the memo", updated: "Yesterday" },
      { id: "c3", title: "Churn by plan tier", preview: "Break churn down by plan and compare it with Q3", updated: "3 days ago" },
    ],
  },
  {
    id: "p2",
    name: "Support macros",
    description: "Rewrite help center replies so they sound like us and link the right article.",
    updated: "Updated yesterday",
    instructions: "Write replies a support agent can send as is. Warm, short, no jargon. End with one next step and the matching help center link.",
    files: [{ id: "f4", name: "Voice and tone guide.pdf", size: 1.1 * MB }],
    chats: [
      { id: "c4", title: "Refund past 30 days", preview: "A customer wants a refund on day 41, what do we say?", updated: "Yesterday" },
      { id: "c5", title: "Two factor reset macro", preview: "Rewrite the 2FA reset macro so it is half as long", updated: "4 days ago" },
    ],
  },
  {
    id: "p3",
    name: "Onboarding research",
    description: "Synthesize twelve user interviews about the first week in the product.",
    updated: "Updated 3 days ago",
    starred: true,
    instructions: "Quote participants by their ID only. Group findings by theme and say how many people raised each one.",
    files: [
      { id: "f5", name: "Interview transcripts.zip", size: 18.6 * MB },
      { id: "f6", name: "Research plan.md", size: 12 * 1024 },
    ],
    chats: [{ id: "c6", title: "Top five themes", preview: "What were the five biggest themes across all interviews?", updated: "3 days ago" }],
  },
  {
    id: "p4",
    name: "API migration",
    description: "Move the billing service from v1 to v2 endpoints without downtime.",
    updated: "Updated last week",
    instructions: "",
    files: [{ id: "f7", name: "openapi-v2.json", size: 420 * 1024 }],
    chats: [],
  },
  {
    id: "p5",
    name: "Launch blog post",
    description: "Write the announcement for Projects and the changelog entry.",
    updated: "Updated 2 weeks ago",
    instructions: "Plain words, no superlatives. Show one real example in every section.",
    files: [],
    chats: [{ id: "c7", title: "Outline the post", preview: "Give me three outlines for the Projects launch post", updated: "2 weeks ago" }],
  },
]

export { KNOWLEDGE_LIMIT, PROJECTS }
export type { Project, ProjectChat }
