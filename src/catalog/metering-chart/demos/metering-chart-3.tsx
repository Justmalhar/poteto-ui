"use client"

import { MeteringChart } from "@/components/dashboard/metering-chart"
import { meteringMonth } from "@/components/dashboard/metering-chart-data"

const data = meteringMonth("Dec", 31, 19, 1_800, 400, 11)

export default function MeteringChartNarrow() {
  return (
    <div className="w-full max-w-[340px]">
      <MeteringChart title="Agent runs" data={data} format="number" unit="Runs" />
    </div>
  )
}
