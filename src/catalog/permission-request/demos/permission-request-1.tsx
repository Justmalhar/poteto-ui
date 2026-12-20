"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import { PermissionRequest, type PermissionDecision } from "@/components/ai/permission-request"

export default function PermissionRequestCalendar() {
  const [log, setLog] = React.useState<string>("Waiting for a decision")
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <PermissionRequest
        agent="Scheduler"
        icon={<CalendarIcon />}
        action="Read and edit your calendar"
        reason="To find a 30 minute slot with Priya next week and send the invite."
        scope={["calendar.events.read", "calendar.events.write"]}
        onDecide={(d: PermissionDecision) => setLog(`onDecide("${d}")`)}
        onRevoke={() => setLog("onRevoke()")}
      />
      <p className="px-1 font-mono text-caption text-muted-foreground">{log}</p>
    </div>
  )
}
