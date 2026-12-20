"use client"

import { UsageDashboard } from "@/components/dashboard/usage-dashboard"

export default function UsageDashboardPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <UsageDashboard defaultRange="24h" />
      </div>
    </div>
  )
}
