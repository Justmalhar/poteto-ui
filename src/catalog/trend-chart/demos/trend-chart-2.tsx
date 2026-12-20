"use client"

import { TrendChart } from "@/components/dashboard/trend-chart"
import { SPEND } from "@/components/dashboard/trend-chart-data"

export default function TrendChartSpend() {
  return (
    <div className="w-full max-w-[560px]">
      <TrendChart
        title="Daily spend"
        data={SPEND}
        defaultType="bar"
        goodDirection="down"
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </div>
  )
}
