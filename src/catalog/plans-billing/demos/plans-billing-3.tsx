"use client"

import { PlansBilling } from "@/components/templates/plans-billing"

export default function PlansBillingFree() {
  return (
    <div className="h-[720px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <PlansBilling
        defaultSubscription={{ plan: "free", interval: "monthly" }}
        usage={[
          { id: "chat", label: "Chat", value: 31_200 },
          { id: "tools", label: "Tool calls", value: 9_800 },
        ]}
        daily={[900, 1400, 2100, 1800, 2600, 3100, 2400, 2900, 3300, 2700]}
        invoices={[]}
      />
    </div>
  )
}
