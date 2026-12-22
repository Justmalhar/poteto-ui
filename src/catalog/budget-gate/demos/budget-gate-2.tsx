"use client"

import { BudgetGate } from "@/components/ai/budget-gate"

export default function BudgetGateStates() {
  return (
    <div className="flex w-full max-w-[460px] flex-col gap-2">
      <BudgetGate state={{ type: "running" }} spent={1.35} limit={5} toFinish={[1.9, 2.8]} progress="3 of 9 market reports written" />
      <BudgetGate state={{ type: "running" }} spent={4.1} limit={5} toFinish={[1.4, 2.1]} />
      <BudgetGate state={{ type: "finished" }} spent={4.62} limit={5} />
      <BudgetGate state={{ type: "stopped" }} spent={5} limit={5} keeps="6 reports and the source list" />
    </div>
  )
}
