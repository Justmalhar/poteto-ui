"use client"

import * as React from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { CompactBreakdown } from "@/components/dashboard/compact-breakdown"
import { SPEND_BY_MODEL, type BreakdownPeriod } from "@/components/dashboard/compact-breakdown-data"

const PERIODS: BreakdownPeriod[] = ["7d", "30d", "90d"]

export default function CompactBreakdownPeriods() {
  const [period, setPeriod] = React.useState<BreakdownPeriod>("7d")
  return (
    <div className="w-full max-w-[440px]">
      <CompactBreakdown
        title="Spend by model"
        format="currency"
        items={SPEND_BY_MODEL[period]}
        action={
          <ToggleGroup aria-label="Period" value={[period]} onValueChange={(next) => next[0] && setPeriod(next[0] as BreakdownPeriod)}>
            {PERIODS.map((p) => (
              <ToggleGroupItem key={p} value={p} size="sm">
                {p}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        }
      />
    </div>
  )
}
