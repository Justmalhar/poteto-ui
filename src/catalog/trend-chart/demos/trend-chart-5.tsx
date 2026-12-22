"use client"

import { TrendChart } from "@/components/dashboard/trend-chart"
import { MODEL_SERIES, QUALITY } from "@/components/dashboard/trend-chart-data"

export default function TrendChartQuality() {
  return (
    <div className="w-full max-w-[560px]">
      <TrendChart
        title="Eval score by model"
        description="Nightly run of the support suite"
        data={QUALITY}
        series={MODEL_SERIES}
        events={[{ at: "Dec 9", title: "Judge prompt changed" }]}
        defaultType="line"
        aggregate="average"
        domain={["auto", "auto"]}
        format={{ style: "percent", maximumFractionDigits: 1 }}
      />
    </div>
  )
}
