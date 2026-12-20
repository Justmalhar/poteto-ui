"use client"

import { TokenBudget } from "@/components/dashboard/token-budget"
import { RUNS } from "@/components/dashboard/token-budget-data"

export default function TokenBudgetWithin() {
  return (
    <div className="w-full max-w-[640px]">
      <TokenBudget title="Tokens per run" description="After raising the limit" data={RUNS} limit={3_000_000} />
    </div>
  )
}
