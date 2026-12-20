"use client"

import { CostWaterfall } from "@/components/dashboard/cost-waterfall"
import { RUN_STEPS } from "@/components/dashboard/cost-waterfall-data"

export default function CostWaterfallRun() {
  return (
    <div className="w-full max-w-[640px]">
      <CostWaterfall title="Run cost" description="Coding agent, run 1487" steps={RUN_STEPS} />
    </div>
  )
}
