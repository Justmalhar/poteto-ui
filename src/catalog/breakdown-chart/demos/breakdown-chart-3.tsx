"use client"

import { BreakdownChart } from "@/components/dashboard/breakdown-chart"
import { USAGE_RECORDS } from "@/components/dashboard/breakdown-chart-data"

export default function BreakdownChartOther() {
  return (
    <div className="w-full max-w-[380px]">
      <BreakdownChart title="Requests" data={USAGE_RECORDS} defaultMeasure="requests" maxSegments={3} />
    </div>
  )
}
