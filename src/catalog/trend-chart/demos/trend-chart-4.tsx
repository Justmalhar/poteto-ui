"use client"

import { TrendChart } from "@/components/dashboard/trend-chart"
import { BY_MODEL, MODEL_EVENTS, MODEL_SERIES } from "@/components/dashboard/trend-chart-data"

export default function TrendChartModels() {
  return (
    <div className="w-full max-w-[680px]">
      <TrendChart
        title="Requests by model"
        description="Drag the ends of the strip to change the range"
        data={BY_MODEL}
        series={MODEL_SERIES}
        events={MODEL_EVENTS}
        defaultType="bar"
        defaultRange={[38, 59]}
        brush
        unfinished
      />
    </div>
  )
}
