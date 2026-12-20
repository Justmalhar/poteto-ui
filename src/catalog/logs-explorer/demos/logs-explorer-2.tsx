"use client"

import { LogsExplorer } from "@/components/dashboard/logs-explorer"

export default function LogsExplorerBurst() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <LogsExplorer defaultLive={false} defaultQuery="status:429" defaultRange={[44, 50]} />
    </div>
  )
}
