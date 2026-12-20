"use client"

import { ModelUsage } from "@/components/dashboard/model-usage"
import { MODEL_USAGE } from "@/components/dashboard/model-usage-data"

export default function ModelUsageCost() {
  return (
    <div className="w-full max-w-[640px]">
      <ModelUsage title="Spend by provider" data={MODEL_USAGE} defaultMeasure="cost" />
    </div>
  )
}
