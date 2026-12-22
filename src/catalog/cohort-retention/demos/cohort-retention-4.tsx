"use client"

import * as React from "react"
import { CohortRetention } from "@/components/dashboard/cohort-retention"
import { WEEKLY } from "@/components/dashboard/cohort-retention-data"

export default function CohortRetentionRetry() {
  const [state, setState] = React.useState<"failed" | "loading" | "ready">("failed")

  React.useEffect(() => {
    if (state !== "loading") return
    const timer = setTimeout(() => setState("ready"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className="w-full max-w-[680px]">
      <CohortRetention
        title="Weekly retention"
        description="By week of first message"
        cohorts={WEEKLY}
        state={state === "failed" ? { type: "failed", title: "The numbers did not load", reason: "The analytics service timed out after 30 seconds.", onRetry: () => setState("loading") } : state}
      />
    </div>
  )
}
