"use client"

import { ChatStarter } from "@/components/templates/chat-starter"

export default function ChatStarterDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ChatStarter />
    </div>
  )
}
