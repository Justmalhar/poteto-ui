"use client"

import { LatencyRange } from "@/components/dashboard/latency-range"
import { LATENCY_HOURS } from "@/components/dashboard/latency-range-data"

export default function LatencyRangeNarrow() {
  return (
    <div className="w-full max-w-[380px]">
      <LatencyRange title="Last 12 hours" data={LATENCY_HOURS.slice(12)} target={1200} />
    </div>
  )
}
