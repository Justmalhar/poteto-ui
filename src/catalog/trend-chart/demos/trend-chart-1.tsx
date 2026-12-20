"use client"

import { TrendChart } from "@/components/dashboard/trend-chart"
import { REQUESTS } from "@/components/dashboard/trend-chart-data"

export default function TrendChartCompare() {
  return (
    <div className="w-full max-w-[560px]">
      <TrendChart title="API requests" description="Last 14 days against the 14 before" data={REQUESTS} />
    </div>
  )
}
