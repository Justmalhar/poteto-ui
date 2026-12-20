"use client"

import { ModelAnalytics } from "@/components/dashboard/model-analytics"

export default function ModelAnalyticsDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ModelAnalytics />
    </div>
  )
}
