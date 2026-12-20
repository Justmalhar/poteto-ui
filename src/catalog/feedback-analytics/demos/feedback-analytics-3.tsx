"use client"

import { FeedbackAnalytics } from "@/components/dashboard/feedback-analytics"

export default function FeedbackAnalyticsConversation() {
  return (
    <div className="h-[680px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <FeedbackAnalytics defaultOpenId="fb-901" />
    </div>
  )
}
