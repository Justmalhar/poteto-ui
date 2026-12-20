"use client"

import { ModelUsage } from "@/components/dashboard/model-usage"
import { MODEL_USAGE } from "@/components/dashboard/model-usage-data"

export default function ModelUsageByModel() {
  return (
    <div className="w-full max-w-[380px]">
      <ModelUsage title="Requests by model" data={MODEL_USAGE} groupBy="model" defaultMeasure="requests" />
    </div>
  )
}
