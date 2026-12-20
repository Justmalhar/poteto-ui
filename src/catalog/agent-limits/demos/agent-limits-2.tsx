"use client"

import { Message } from "@/components/ai/message"
import { AgentLimitNotice } from "@/components/ai/agent-limits"

export default function AgentLimitsInline() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-6 rounded-xl bg-card p-5">
      <Message role="user" animate={false}>
        Can you turn these meeting notes into a project brief?
      </Message>
      <AgentLimitNotice
        reason="You have used all 500 messages on Pro."
        resetIn={42 * 60 + 10}
        onUpgrade={() => {}}
      />
    </div>
  )
}
