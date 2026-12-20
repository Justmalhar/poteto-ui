"use client"

import { SharedConversation } from "@/components/templates/shared-conversation"

export default function SharedConversationDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <SharedConversation />
    </div>
  )
}
