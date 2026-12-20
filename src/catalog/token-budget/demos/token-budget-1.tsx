"use client"

import { TokenBudget } from "@/components/dashboard/token-budget"
import { RUNS } from "@/components/dashboard/token-budget-data"

export default function TokenBudgetRuns() {
  return (
    <div className="w-full max-w-[640px]">
      <TokenBudget title="Tokens per run" description="Research agent, last 16 runs" data={RUNS} limit={1_600_000} />
    </div>
  )
}
