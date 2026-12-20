"use client"

import { GenerativeChat } from "@/components/templates/generative-chat"

export default function GenerativeChatDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <GenerativeChat />
    </div>
  )
}
