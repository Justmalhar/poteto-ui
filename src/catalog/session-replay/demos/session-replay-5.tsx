"use client"

import * as React from "react"
import type { DashboardPanelState } from "@/components/dashboard/dashboard-panel"
import { SessionReplay } from "@/components/dashboard/session-replay"
import { REFUND_SESSION } from "@/catalog/session-replay/sessions"

export default function SessionReplayFailed() {
  const [phase, setPhase] = React.useState<"failed" | "loading" | "ready">("failed")

  // Stands in for the second request.
  React.useEffect(() => {
    if (phase !== "loading") return
    const id = setTimeout(() => setPhase("ready"), 1400)
    return () => clearTimeout(id)
  }, [phase])

  const state: DashboardPanelState =
    phase === "failed" ? { type: "failed", title: "The recording did not load", reason: "The session itself finished. Only its replay is missing.", onRetry: () => setPhase("loading") } : phase

  return (
    <div className="w-full max-w-[960px]">
      <SessionReplay title="Refund a duplicate charge" description="Nova for Fernway Outfitters, 12 March, 14:02 UTC" steps={REFUND_SESSION} state={state} />
    </div>
  )
}
