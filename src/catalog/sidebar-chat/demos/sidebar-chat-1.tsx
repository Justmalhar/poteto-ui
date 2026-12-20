"use client"

import { SidebarChat } from "@/components/templates/sidebar-chat"

export default function SidebarChatDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <SidebarChat />
    </div>
  )
}
