"use client"

import { LogsExplorer } from "@/components/dashboard/logs-explorer"

export default function LogsExplorerLive() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <LogsExplorer />
    </div>
  )
}
