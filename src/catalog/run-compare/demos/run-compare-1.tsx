"use client"

import { RunCompare } from "@/components/dashboard/run-compare"
import { RUN_12, RUN_13 } from "@/catalog/run-compare/runs"

export default function RunCompareFailed() {
  return (
    <div className="w-full max-w-[960px]">
      <RunCompare title="Move the invoice export to API v2" description="Same task and prompt, two models" a={RUN_12} b={RUN_13} />
    </div>
  )
}
