"use client"

import * as React from "react"
import { MeteringChart } from "@/components/dashboard/metering-chart"
import { DECEMBER_TOKENS } from "@/components/dashboard/metering-chart-data"

const TODAY = 19

export default function MeteringChartLive() {
  const [extra, setExtra] = React.useState(0)
  React.useEffect(() => {
    const timer = window.setInterval(() => setExtra((n) => (n > 1_400_000 ? n : n + 110_000 + (n % 7) * 10_000)), 2000)
    return () => window.clearInterval(timer)
  }, [])
  const data = DECEMBER_TOKENS.map((d, i) => (i === TODAY && d.value !== null ? { ...d, value: d.value + extra } : d))
  return (
    <div className="w-full max-w-[680px]">
      <MeteringChart title="Tokens this month" description="December, metered daily in UTC" data={data} unit="Tokens" />
    </div>
  )
}
