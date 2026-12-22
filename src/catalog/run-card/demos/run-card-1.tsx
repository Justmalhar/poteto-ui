"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { StatusIcon } from "@/components/ui/status-icon"
import { RunCard, RunCardHead, RunConfirm, RunRow } from "@/components/ai/run-card"

export default function RunCardParts() {
  const [ended, setEnded] = React.useState(false)
  return (
    <RunCard aria-label="Site migration" className="max-w-[460px]" announce={ended ? "Migration stopped" : ""}>
      <RunCardHead
        icon={<StatusIcon aria-hidden status={ended ? "cancelled" : "running"} />}
        title="Move the help centre to the new site"
        detail={ended ? "Stopped. The 84 moved articles stay where they are." : "84 of 120 articles moved"}
        meta="12 min"
      />
      <RunRow icon={<StatusIcon aria-hidden status="done" />} title="Copy articles and images" meta="84" />
      <RunRow
        icon={<StatusIcon aria-hidden status="waiting" />}
        title="Three articles share one address"
        detail="Pick which one keeps /billing/refunds"
        actions={
          <Button variant="secondary" size="sm">
            Review
          </Button>
        }
      />
      <RunRow icon={<StatusIcon aria-hidden status={ended ? "skipped" : "queued"} />} title="Redirect the old addresses" />
      {!ended && (
        <RunConfirm label="Stop" question="Stop the migration? Moved articles stay moved." keepLabel="Keep going" confirmLabel="Stop it" onConfirm={() => setEnded(true)}>
          <Button size="sm">Open run</Button>
        </RunConfirm>
      )}
    </RunCard>
  )
}
