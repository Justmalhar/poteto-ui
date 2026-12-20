"use client"

import { TokenBudget } from "@/components/dashboard/token-budget"
import { DAYS } from "@/components/dashboard/token-budget-data"

export default function TokenBudgetDailySpend() {
  return (
    <div className="w-full max-w-[420px]">
      <TokenBudget
        title="Daily spend cap"
        data={DAYS}
        limit={50}
        noun={["day", "days"]}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
      />
    </div>
  )
}
