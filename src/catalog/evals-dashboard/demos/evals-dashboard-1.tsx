"use client"

import { EvalsDashboard } from "@/components/dashboard/evals-dashboard"

export default function EvalsDashboardDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <EvalsDashboard />
    </div>
  )
}
