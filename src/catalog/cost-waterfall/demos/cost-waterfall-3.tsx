"use client"

import { CostWaterfall } from "@/components/dashboard/cost-waterfall"
import { SHORT_RUN } from "@/components/dashboard/cost-waterfall-data"

export default function CostWaterfallShort() {
  return (
    <div className="w-full max-w-[340px]">
      <CostWaterfall title="Support answer" steps={SHORT_RUN} />
    </div>
  )
}
