"use client"

import { TrendChart } from "@/components/dashboard/trend-chart"
import { LATENCY } from "@/components/dashboard/trend-chart-data"

export default function TrendChartSparkline() {
  return (
    <div className="w-full max-w-[360px]">
      <TrendChart
        title="Median latency"
        description="Today, by hour"
        data={LATENCY}
        defaultType="sparkline"
        aggregate="average"
        seriesLabel="Latency (ms)"
        goodDirection="down"
        format={{ maximumFractionDigits: 0 }}
      />
    </div>
  )
}
