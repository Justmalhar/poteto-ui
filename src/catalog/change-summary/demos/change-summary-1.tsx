"use client"

import { ChangeSummary } from "@/components/dashboard/change-summary"
import { wave } from "@/components/dashboard/stat-card-data"

const items = [
  { id: "spend", label: "Spend", value: 1284.5, format: "currency", delta: 0.214, lowerIsBetter: true, series: wave(7, 160, 20, 2, 8) },
  { id: "success", label: "Run success rate", value: 0.962, format: "percent", delta: 0.031, series: wave(7, 0.92, 0.02, 3, 0.006) },
  { id: "latency", label: "p95 latency", value: 1840, format: "duration", delta: -0.118, lowerIsBetter: true, series: wave(7, 2100, 120, 4, -40) },
  { id: "tokens", label: "Tokens per run", value: 18_400, format: "compact", delta: 0.064, lowerIsBetter: true, series: wave(7, 17_000, 900, 5, 200) },
  { id: "escalations", label: "Human escalations", value: 37, delta: -0.26, lowerIsBetter: true, series: wave(7, 6, 2, 6, -0.3) },
  { id: "evals", label: "Eval score", value: 0.84, format: "score", delta: 0, series: wave(7, 0.84, 0.01, 7) },
] as const

export default function ChangeSummaryWeek() {
  return (
    <div className="w-full max-w-[520px]">
      <ChangeSummary title="What moved this week" description="Dec 14 to Dec 20 against the week before" items={[...items]} />
    </div>
  )
}
