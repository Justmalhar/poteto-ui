"use client"

import { ChatSettings } from "@/components/templates/chat-settings"

export default function ChatSettingsPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <ChatSettings />
      </div>
    </div>
  )
}
