"use client"

import { PlansBilling } from "@/components/templates/plans-billing"

export default function PlansBillingPhone() {
  return (
    <div className="h-[720px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <PlansBilling />
      </div>
    </div>
  )
}
