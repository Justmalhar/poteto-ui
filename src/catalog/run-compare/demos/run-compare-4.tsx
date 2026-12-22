"use client"

import { RunCompare } from "@/components/dashboard/run-compare"
import { RUN_12, RUN_15 } from "@/catalog/run-compare/runs"

export default function RunCompareNothingShared() {
  return (
    <div className="w-full max-w-[380px]">
      <RunCompare title="Move the invoice export to API v2" a={RUN_12} b={RUN_15} />
    </div>
  )
}
