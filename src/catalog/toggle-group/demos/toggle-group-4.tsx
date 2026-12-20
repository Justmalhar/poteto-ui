"use client"

import { useState } from "react"
import { BotIcon, MessageCircleIcon, TelescopeIcon } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const HINTS: Record<string, string> = {
  chat: "Quick answers from what the model already knows.",
  research: "Searches dozens of sources and cites each claim.",
  agent: "Plans, runs tools and asks before anything risky.",
}

export default function ToggleGroupReplyMode() {
  const [mode, setMode] = useState("chat")
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3 rounded-lg bg-card p-5">
      <ToggleGroup
        value={[mode]}
        onValueChange={(next) => next[0] && setMode(next[0])}
        aria-label="Reply mode"
      >
        <ToggleGroupItem value="chat"><MessageCircleIcon data-icon="inline-start" /> Chat</ToggleGroupItem>
        <ToggleGroupItem value="research"><TelescopeIcon data-icon="inline-start" /> Research</ToggleGroupItem>
        <ToggleGroupItem value="agent"><BotIcon data-icon="inline-start" /> Agent</ToggleGroupItem>
      </ToggleGroup>
      <p className="text-center text-caption text-muted-foreground">{HINTS[mode]}</p>
    </div>
  )
}
