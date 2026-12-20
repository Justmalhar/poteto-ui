"use client"

import { MetricTabs } from "@/components/dashboard/metric-tabs"
import { METRIC_TABS_SAMPLE } from "@/components/dashboard/metric-tabs-data"

export default function MetricTabsCompare() {
  return (
    <div className="w-full max-w-[760px]">
      <MetricTabs
        metrics={METRIC_TABS_SAMPLE}
        title="This fortnight against the last"
        defaultValue="spend"
        defaultChart="bar"
        defaultCompare
      />
    </div>
  )
}
