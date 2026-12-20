"use client"

import { MultiAgentChat } from "@/components/templates/multi-agent-chat"

export default function MultiAgentChatDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <MultiAgentChat />
    </div>
  )
}
