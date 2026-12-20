"use client"

import { BreakdownChart } from "@/components/dashboard/breakdown-chart"
import { USAGE_RECORDS } from "@/components/dashboard/breakdown-chart-data"

export default function BreakdownChartByModel() {
  return (
    <div className="w-full max-w-[640px]">
      <BreakdownChart title="Usage breakdown" description="Last 7 days, all workspaces" data={USAGE_RECORDS} />
    </div>
  )
}
