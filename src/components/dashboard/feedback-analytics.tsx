"use client"

import * as React from "react"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader, type DashboardShellProps } from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"
import { FEEDBACK_ANALYTICS, FEEDBACK_SECTIONS, type FeedbackAnalyticsData } from "@/components/dashboard/feedback-analytics-data"
import { FeedbackAnalyticsFeed } from "@/components/dashboard/feedback-analytics-feed"
import { FeedbackAnalyticsThemes } from "@/components/dashboard/feedback-analytics-themes"
import { RatingDistribution } from "@/components/dashboard/rating-distribution"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { TrendChart } from "@/components/dashboard/trend-chart"

type FeedbackAnalyticsProps = Omit<DashboardShellProps, "sidebar" | "variant" | "children"> & {
  /** Stats, trend, ratings, complaint themes and the feed. Every block reads from this one object. */
  data?: FeedbackAnalyticsData
  /** Complaint theme expanded on first render. */
  defaultTheme?: string
  /** Feedback whose conversation is open on first render. */
  defaultOpenId?: string | null
}

function FeedbackAnalytics({ data = FEEDBACK_ANALYTICS, defaultTheme, defaultOpenId = null, ...props }: FeedbackAnalyticsProps) {
  const [nav, setNav] = React.useState("feedback")

  return (
    <DashboardShell
      variant="inset"
      sidebar={
        <DashboardSidebar workspaces={sampleWorkspaces} sections={FEEDBACK_SECTIONS} active={nav} onActiveChange={setNav} usage={sampleUsage} user={sampleUser} />
      }
      {...props}
    >
      <DashboardShellHeader crumbs={["Acme AI", "Monitor", "Feedback"]} />
      <DashboardShellContent>
        <DashboardPageHeader
          title="Feedback"
          description="How people rate the answers, what they complain about and where to look first. Last 30 days."
        />
        <StatGrid>
          <StatCard label="CSAT" value={data.csat} format="percent" delta={data.csatDelta} deltaLabel="vs last 30 days" className="shadow-ring" />
          <StatCard label="Thumbs up" value={data.thumbsUp} format="percent" delta={data.thumbsDelta} deltaLabel="vs last 30 days" className="shadow-ring" />
          <StatCard
            label="Reports"
            value={data.reports}
            delta={data.reportsDelta}
            lowerIsBetter
            deltaLabel="vs last 30 days"
            className="shadow-ring"
          />
          <StatCard
            label="Time to resolve"
            value={data.resolutionHours}
            format="compact"
            delta={data.resolutionDelta}
            lowerIsBetter
            deltaLabel="vs last 30 days"
            action={<span className="text-caption text-muted-foreground">hours, median</span>}
            className="shadow-ring"
          />
        </StatGrid>
        <div className="@container/fb flex flex-col gap-4">
          <div className="grid items-start gap-4 @3xl/fb:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <TrendChart
              title="Low ratings"
              description="One or two stars a day, against the 30 days before"
              data={data.trend}
              goodDirection="down"
              defaultType="bar"
              seriesLabel="Last 30 days"
              previousLabel="30 days before"
            />
            <RatingDistribution rows={data.ratings} title="Ratings by surface" />
          </div>
          <div className="grid items-start gap-4 @3xl/fb:grid-cols-2">
            <FeedbackAnalyticsThemes themes={data.themes} defaultOpen={defaultTheme} />
            <FeedbackAnalyticsFeed entries={data.feed} themes={data.themes} defaultOpenId={defaultOpenId} />
          </div>
        </div>
      </DashboardShellContent>
    </DashboardShell>
  )
}

export { FeedbackAnalytics }
export type { FeedbackAnalyticsProps }
