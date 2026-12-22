"use client"

import { RunCompare } from "@/components/dashboard/run-compare"
import { RUN_13, RUN_14 } from "@/catalog/run-compare/runs"

export default function RunCompareClose() {
  return (
    <div className="w-full max-w-[960px]">
      <RunCompare title="Move the invoice export to API v2" description="Same model, before and after a prompt change" a={RUN_13} b={RUN_14} />
    </div>
  )
}
