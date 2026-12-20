"use client"

import { ChatStarter } from "@/components/templates/chat-starter"

export default function ChatStarterPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <ChatStarter
          greeting="Hi, what's broken?"
          description="Paste an error or describe the bug."
          suggestions={["My React list re-renders every row", "This SQL query got slow", "Clean up a messy CSV"]}
          defaultModel="poteto-fast"
        />
      </div>
    </div>
  )
}
