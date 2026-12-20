"use client"

import { LogsExplorer } from "@/components/dashboard/logs-explorer"
import { LOG_SEED } from "@/components/dashboard/log-stream-data"

const failed = LOG_SEED.find((e) => e.status === 500 && e.route === "/v1/messages")

export default function LogsExplorerDetail() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <LogsExplorer defaultLive={false} defaultLevel="error" defaultSelectedId={failed?.id ?? null} />
    </div>
  )
}
