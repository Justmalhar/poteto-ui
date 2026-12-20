"use client"

import { SharedConversation } from "@/components/templates/shared-conversation"

export default function SharedConversationPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <SharedConversation />
      </div>
    </div>
  )
}
