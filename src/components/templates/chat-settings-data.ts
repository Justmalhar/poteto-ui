import type { LucideIcon } from "lucide-react"
import { GitPullRequestIcon, HardDriveIcon, HashIcon, ListTodoIcon } from "lucide-react"
import type { Memory } from "@/components/ai/memory-chips"

type SectionId = "general" | "personalization" | "model" | "memory" | "tools" | "data"

type Settings = {
  theme: "light" | "dark" | "system"
  language: string
  enterSends: boolean
  about: string
  style: string
  model: string
  temperature: number
  maxTokens: number
  useMemory: boolean
  tools: Record<string, boolean>
  improve: boolean
}

const SECTIONS: { id: SectionId; label: string; description: string }[] = [
  { id: "general", label: "General", description: "Theme, language and how Enter behaves" },
  { id: "personalization", label: "Personalization", description: "What the assistant knows and how it answers" },
  { id: "model", label: "Model", description: "Default model and how it samples" },
  { id: "memory", label: "Memory", description: "Things it remembers between chats" },
  { id: "tools", label: "Tools and connectors", description: "What it can use and reach" },
  { id: "data", label: "Data controls", description: "Export or delete your history" },
]

const LANGUAGES = [
  { value: "auto", label: "Auto detect" },
  { value: "en", label: "English" },
  { value: "es", label: "Español" },
  { value: "de", label: "Deutsch" },
  { value: "fr", label: "Français" },
  { value: "hi", label: "हिन्दी" },
  { value: "ja", label: "日本語" },
]

const INSTRUCTION_LIMIT = 1500

const DEFAULTS: Settings = {
  theme: "system",
  language: "auto",
  enterSends: true,
  about:
    "I lead a small frontend team at a design tools startup. Most of my questions are about React, TypeScript and Postgres. I live in Lisbon.",
  style: "Be direct. Lead with the answer, then the why. Use code over prose when it is shorter, and skip the pleasantries.",
  model: "poteto-large",
  temperature: 0.7,
  maxTokens: 4096,
  useMemory: true,
  tools: { search: true, code: true, image: false, canvas: true },
  improve: false,
}

const MEMORIES: Memory[] = [
  { id: "m1", text: "Prefers TypeScript over JavaScript" },
  { id: "m2", text: "Uses Postgres 16 with Drizzle" },
  { id: "m3", text: "Team ships on Fridays" },
  { id: "m4", text: "Vegetarian" },
  { id: "m5", text: "Writes docs in British English" },
]

const TOOLS = [
  { id: "search", label: "Web search", description: "Looks things up and cites the pages it read" },
  { id: "code", label: "Code interpreter", description: "Runs Python in a sandbox to check math and data" },
  { id: "image", label: "Image generation", description: "Draws images when you ask for one" },
  { id: "canvas", label: "Canvas", description: "Opens long writing and code beside the chat" },
]

type ConnectorState = "idle" | "connecting" | "connected"

const CONNECTORS: { id: string; label: string; description: string; icon: LucideIcon; initial: ConnectorState }[] = [
  { id: "drive", label: "Google Drive", description: "Search and cite your docs and sheets", icon: HardDriveIcon, initial: "connected" },
  { id: "github", label: "GitHub", description: "Read repositories, issues and pull requests", icon: GitPullRequestIcon, initial: "idle" },
  { id: "slack", label: "Slack", description: "Find threads and summarize channels", icon: HashIcon, initial: "idle" },
  { id: "linear", label: "Linear", description: "Look up and file issues", icon: ListTodoIcon, initial: "connected" },
]

export { CONNECTORS, DEFAULTS, INSTRUCTION_LIMIT, LANGUAGES, MEMORIES, SECTIONS, TOOLS }
export type { ConnectorState, SectionId, Settings }
