import type { ComposerAttachment } from "@/components/ai/attachments"

const AVATARS = ["book", "sparkles", "chart", "code", "palette", "bot"] as const
type AvatarKey = (typeof AVATARS)[number]

const TOOLS = [
  { id: "web", title: "Web search", description: "Looks up current pages and cites them." },
  { id: "code", title: "Code interpreter", description: "Runs Python to analyze data and do math." },
  { id: "image", title: "Image generation", description: "Draws images and diagrams from a prompt." },
  { id: "files", title: "Files", description: "Reads the knowledge files below when it answers." },
] as const
type ToolId = (typeof TOOLS)[number]["id"]

const VISIBILITY = [
  { value: "private", title: "Only me", description: "Nobody else can find or use it." },
  { value: "link", title: "Anyone with the link", description: "People you share the link with can chat with it." },
  { value: "workspace", title: "Workspace", description: "Everyone in Acme Labs sees it in the agent directory." },
] as const
type Visibility = (typeof VISIBILITY)[number]["value"]

type AgentDraft = {
  name: string
  avatar: AvatarKey
  description: string
  instructions: string
  model: string
  starters: string[]
  tools: Record<ToolId, boolean>
  files: ComposerAttachment[]
  visibility: Visibility
}

const INSTRUCTIONS_MAX = 2000
const STARTERS_MAX = 4

const DEFAULT_DRAFT: AgentDraft = {
  name: "Research Buddy",
  avatar: "book",
  description: "Finds good sources and explains them in plain language.",
  instructions:
    "Answer in plain language and cite every claim. Start with a two sentence summary, then the details. If a question is ambiguous, ask one clarifying question before you answer.",
  model: "poteto-large",
  starters: ["Summarize the latest on solid state batteries", "Compare three note taking apps", "Explain RAG like I'm new to it"],
  tools: { web: true, code: false, image: false, files: true },
  files: [
    { id: "k1", name: "research-style-guide.pdf", size: 482_000 },
    { id: "k2", name: "trusted-sources.csv", size: 18_400 },
  ],
  visibility: "private",
}

const TOOL_LINES: Record<ToolId, string> = {
  web: "check current sources with **web search** and link each one",
  code: "run the numbers in the **code interpreter** so they are exact",
  image: "sketch a diagram with **image generation** if a picture helps",
  files: "ground the answer in your **knowledge files**",
}

const firstSentence = (text: string) => text.trim().match(/^[^.!?]*[.!?]?/)?.[0].trim() ?? ""

/** The preview has no model behind it; it shows the draft's own instructions and tools steering the reply. */
function previewReply(prompt: string, draft: AgentDraft) {
  const rule = firstSentence(draft.instructions)
  const tools = TOOLS.filter((tool) => draft.tools[tool.id] && (tool.id !== "files" || draft.files.length > 0)).map((tool) => TOOL_LINES[tool.id])
  const parts = [
    `Happy to help with **${prompt.trim()}**.`,
    rule ? `I'll follow my instructions: _${rule}_` : "I have no instructions yet, so I'll keep this general.",
    tools.length ? `To answer, I'll:\n\n${tools.map((line) => `- ${line}`).join("\n")}` : "I have no tools turned on, so I'll answer from what I know.",
    "Which part should I start with?",
  ]
  return parts.join("\n\n")
}

export { AVATARS, TOOLS, VISIBILITY, DEFAULT_DRAFT, INSTRUCTIONS_MAX, STARTERS_MAX, previewReply }
export type { AgentDraft, AvatarKey, ToolId, Visibility }
