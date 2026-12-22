"use client"

import * as React from "react"
import { Composer } from "@/components/ai/composer"
import { GhostText, type GhostSuggestion } from "@/components/ai/ghost-text"
import { Kbd } from "@/components/ui/kbd"

const PROMPTS = [
  "Write a release note for the export fix, in two sentences",
  "Write a polite no to the Friday meeting",
  "Summarize this thread for someone who joins today",
  "Summarize the open questions and who owns each",
  "Plan a two week trial with three milestones",
]

export default function GhostTextLive() {
  const [draft, setDraft] = React.useState("Summarize")
  const [suggestion, setSuggestion] = React.useState<GhostSuggestion | null>(null)
  const [loading, setLoading] = React.useState(true)

  // Stands in for a completion model that takes a moment. A slow reply may land after more typing.
  React.useEffect(() => {
    const timer = setTimeout(() => {
      const match = draft.length > 2 ? PROMPTS.find((prompt) => prompt.toLowerCase().startsWith(draft.toLowerCase()) && prompt.length > draft.length) : undefined
      setSuggestion(match ? { for: draft, text: match.slice(draft.length) } : null)
      setLoading(false)
    }, 600)
    return () => clearTimeout(timer)
  }, [draft])

  const change = (next: string) => {
    setDraft(next)
    setLoading(PROMPTS.some((prompt) => prompt.toLowerCase().startsWith(next.toLowerCase()) && next.length > 2))
  }

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <GhostText value={draft} suggestion={suggestion} loading={loading}>
        <Composer value={draft} onValueChange={change} placeholder="Try Write, Summarize or Plan" />
      </GhostText>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 px-3 text-caption text-muted-foreground pointer-coarse:hidden">
        <li className="flex items-center gap-1">
          <Kbd className="bg-card shadow-ring">Tab</Kbd> all of it
        </li>
        <li className="flex items-center gap-1">
          <Kbd className="bg-card shadow-ring">Option</Kbd> <Kbd className="bg-card shadow-ring">Right</Kbd> one word
        </li>
        <li className="flex items-center gap-1">
          <Kbd className="bg-card shadow-ring">Esc</Kbd> not now
        </li>
      </ul>
    </div>
  )
}
