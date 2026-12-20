"use client"

import { UsageDashboard } from "@/components/dashboard/usage-dashboard"

export default function UsageDashboardDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <UsageDashboard />
    </div>
  )
}
