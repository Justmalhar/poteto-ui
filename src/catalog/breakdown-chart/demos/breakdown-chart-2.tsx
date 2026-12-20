"use client"

import { BreakdownChart } from "@/components/dashboard/breakdown-chart"
import { USAGE_RECORDS } from "@/components/dashboard/breakdown-chart-data"

export default function BreakdownChartCostByProject() {
  return (
    <div className="w-full max-w-[640px]">
      <BreakdownChart title="Spend by project" data={USAGE_RECORDS} defaultMeasure="cost" defaultSlice="project" />
    </div>
  )
}
