"use client"

import { MultiAgentChat } from "@/components/templates/multi-agent-chat"

export default function MultiAgentChatPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <MultiAgentChat initialTask="Speed up the orders page" />
      </div>
    </div>
  )
}
