"use client"

import { QualityCostMap } from "@/components/dashboard/quality-cost-map"
import { MODELS } from "@/components/dashboard/quality-cost-map-data"

export default function QualityCostMapModels() {
  return (
    <div className="w-full max-w-[720px]">
      <QualityCostMap title="Which model is worth it" description="Support suite, graded Dec 12" data={MODELS} requestsLabel="Requests last week" defaultPinned={["Mini", "Standard"]} />
    </div>
  )
}
