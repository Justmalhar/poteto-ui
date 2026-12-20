"use client"

import { FeedbackAnalytics } from "@/components/dashboard/feedback-analytics"

export default function FeedbackAnalyticsDefault() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <FeedbackAnalytics defaultTheme="facts" />
    </div>
  )
}
