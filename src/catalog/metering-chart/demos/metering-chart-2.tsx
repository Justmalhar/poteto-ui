"use client"

import { MeteringChart } from "@/components/dashboard/metering-chart"
import { NOVEMBER_SPEND } from "@/components/dashboard/metering-chart-data"

export default function MeteringChartClosed() {
  return (
    <div className="w-full max-w-[680px]">
      <MeteringChart title="November spend" description="Closed and invoiced" data={NOVEMBER_SPEND} format="currency" unit="Spend" live={false} />
    </div>
  )
}
