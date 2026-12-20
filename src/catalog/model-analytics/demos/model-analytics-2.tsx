"use client"

import { ModelAnalytics } from "@/components/dashboard/model-analytics"

export default function ModelAnalyticsProvider() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ModelAnalytics defaultFilter={{ query: "", facets: { provider: ["Anthropic"] } }} />
    </div>
  )
}
