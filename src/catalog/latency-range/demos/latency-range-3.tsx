"use client"

import { LatencyRange } from "@/components/dashboard/latency-range"
import { LATENCY_HOURS } from "@/components/dashboard/latency-range-data"

export default function LatencyRangeHealthy() {
  return (
    <div className="w-full max-w-[640px]">
      <LatencyRange title="Batch embeddings" description="A looser target, met every hour" data={LATENCY_HOURS} target={2400} />
    </div>
  )
}
