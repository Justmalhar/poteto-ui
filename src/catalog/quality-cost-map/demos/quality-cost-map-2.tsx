"use client"

import { QualityCostMap } from "@/components/dashboard/quality-cost-map"
import { PROMPTS } from "@/components/dashboard/quality-cost-map-data"

export default function QualityCostMapPrompts() {
  return (
    <div className="w-full max-w-[720px]">
      <QualityCostMap title="Refund prompt versions" description="Same model, six prompts" data={PROMPTS} defaultLog={false} defaultPinned={["v12", "v13 draft"]} />
    </div>
  )
}
