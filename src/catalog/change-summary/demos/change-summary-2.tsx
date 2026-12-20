"use client"

import { ChangeSummary } from "@/components/dashboard/change-summary"

const items = [
  { id: "signups", label: "New workspaces", value: 412, delta: 0.18 },
  { id: "active", label: "Weekly active agents", value: 2_930, format: "compact" as const, delta: 0.042 },
  { id: "churn", label: "Cancelled seats", value: 19, delta: 0.27, lowerIsBetter: true },
  { id: "tickets", label: "Support tickets", value: 64, delta: -0.09, lowerIsBetter: true },
]

export default function ChangeSummaryNarrow() {
  return (
    <div className="w-full max-w-[320px]">
      <ChangeSummary title="Growth" items={items} />
    </div>
  )
}
