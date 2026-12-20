"use client"

import { SidebarChat } from "@/components/templates/sidebar-chat"

export default function SidebarChatPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <SidebarChat greeting="Ask me anything" defaultModel="poteto-fast" />
      </div>
    </div>
  )
}
