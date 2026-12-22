"use client"

import { QualityCostMap } from "@/components/dashboard/quality-cost-map"
import { MODELS } from "@/components/dashboard/quality-cost-map-data"

export default function QualityCostMapNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <QualityCostMap title="Quality against cost" data={MODELS} costLabel="Cost per 1,000" mono />
    </div>
  )
}
