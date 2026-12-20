"use client"

import { CopilotSidebar } from "@/components/templates/copilot-sidebar"

export default function CopilotSidebarDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <CopilotSidebar defaultSelectedId="p1" />
    </div>
  )
}
