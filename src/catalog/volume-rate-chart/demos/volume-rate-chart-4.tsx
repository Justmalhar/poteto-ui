"use client"

import * as React from "react"
import { VolumeRateChart } from "@/components/dashboard/volume-rate-chart"
import { HOURS } from "@/components/dashboard/volume-rate-chart-data"

export default function VolumeRateChartRetry() {
  const [state, setState] = React.useState<"failed" | "loading" | "ready">("failed")

  React.useEffect(() => {
    if (state !== "loading") return
    const timer = setTimeout(() => setState("ready"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className="w-full max-w-[680px]">
      <VolumeRateChart
        title="Requests and errors"
        description="Dec 14 by hour, UTC"
        data={HOURS}
        state={state === "failed" ? { type: "failed", title: "The numbers did not load", reason: "The analytics service timed out after 30 seconds.", onRetry: () => setState("loading") } : state}
      />
    </div>
  )
}
