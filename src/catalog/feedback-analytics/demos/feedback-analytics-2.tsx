"use client"

import { FeedbackAnalytics } from "@/components/dashboard/feedback-analytics"
import { FEEDBACK_ANALYTICS_LAUNCH } from "@/components/dashboard/feedback-analytics-data"

export default function FeedbackAnalyticsLaunch() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <FeedbackAnalytics data={FEEDBACK_ANALYTICS_LAUNCH} defaultTheme="slow" />
    </div>
  )
}
