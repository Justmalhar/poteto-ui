"use client"

import { LatencyRange } from "@/components/dashboard/latency-range"
import { LATENCY_HOURS } from "@/components/dashboard/latency-range-data"

export default function LatencyRangeDay() {
  return (
    <div className="w-full max-w-[640px]">
      <LatencyRange title="Response latency" description="Chat completions, last 24 hours" data={LATENCY_HOURS} target={1200} />
    </div>
  )
}
