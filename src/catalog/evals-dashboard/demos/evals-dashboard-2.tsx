"use client"

import { EvalsDashboard } from "@/components/templates/evals-dashboard"

export default function EvalsDashboardRag() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <EvalsDashboard defaultSuite="rag" defaultRange="30d" />
      </div>
    </div>
  )
}
