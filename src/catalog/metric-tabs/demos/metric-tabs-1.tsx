"use client"

import { MetricTabs } from "@/components/dashboard/metric-tabs"
import { METRIC_TABS_SAMPLE } from "@/components/dashboard/metric-tabs-data"

export default function MetricTabsDefault() {
  return (
    <div className="w-full max-w-[760px]">
      <MetricTabs metrics={METRIC_TABS_SAMPLE} title="API traffic" description="Dec 1 to Dec 14" />
    </div>
  )
}
