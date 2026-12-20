"use client"

import { ModelUsage } from "@/components/dashboard/model-usage"
import { MODEL_USAGE } from "@/components/dashboard/model-usage-data"

export default function ModelUsageByProvider() {
  return (
    <div className="w-full max-w-[640px]">
      <ModelUsage description="December so far, all projects" data={MODEL_USAGE} />
    </div>
  )
}
