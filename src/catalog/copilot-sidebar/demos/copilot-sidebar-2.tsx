"use client"

import { CopilotSidebar } from "@/components/templates/copilot-sidebar"

export default function CopilotSidebarPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <CopilotSidebar defaultOpen={false} defaultSelectedId="p3" />
      </div>
    </div>
  )
}
