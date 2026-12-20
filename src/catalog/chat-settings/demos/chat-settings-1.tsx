"use client"

import { ChatSettings } from "@/components/templates/chat-settings"

export default function ChatSettingsDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ChatSettings />
    </div>
  )
}
