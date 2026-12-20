"use client"

import { CostWaterfall } from "@/components/dashboard/cost-waterfall"
import { RUN_STEPS } from "@/components/dashboard/cost-waterfall-data"

export default function CostWaterfallTokens() {
  return (
    <div className="w-full max-w-[640px]">
      <CostWaterfall title="Run tokens" description="The same run, counted in tokens" steps={RUN_STEPS} defaultMeasure="tokens" />
    </div>
  )
}
