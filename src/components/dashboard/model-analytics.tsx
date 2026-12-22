"use client"

import * as React from "react"
import { BellIcon, SearchXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DateRangePicker, type DateRangePickerValue } from "@/components/ui/date-range-picker"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { BreakdownChart } from "@/components/dashboard/breakdown-chart"
import { ChangeSummary } from "@/components/dashboard/change-summary"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DashboardPageHeader, DashboardShell, DashboardShellContent, DashboardShellHeader } from "@/components/dashboard/dashboard-shell"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import { sampleUsage, sampleUser, sampleWorkspaces } from "@/components/dashboard/dashboard-sidebar-data"
import { EMPTY_FILTER, FilterBar, type FilterValue } from "@/components/dashboard/filter-bar"
import { LatencyRange } from "@/components/dashboard/latency-range"
import { MetricTabs } from "@/components/dashboard/metric-tabs"
import { ModelUsage } from "@/components/dashboard/model-usage"
import { TokenBudget } from "@/components/dashboard/token-budget"
import {
  DEFAULT_RANGE,
  LATENCY_TARGET,
  MODEL_ANALYTICS_SECTIONS,
  MODEL_ANALYTICS_TODAY,
  facetsFor,
  selectModelAnalytics,
} from "@/components/dashboard/model-analytics-data"
import { ModelAnalyticsRequests } from "@/components/dashboard/model-analytics-requests"

type ModelAnalyticsProps = React.ComponentProps<"div"> & {
  /** Provider, model and project filters on first render. */
  defaultFilter?: FilterValue
  /** Date range on first render. Defaults to the last 7 days of the sample data. */
  defaultRange?: DateRangePickerValue
}

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

function ModelAnalytics({ defaultFilter = EMPTY_FILTER, defaultRange = DEFAULT_RANGE, className, ...props }: ModelAnalyticsProps) {
  const [active, setActive] = React.useState("models")
  const [range, setRange] = React.useState<DateRangePickerValue>(defaultRange)
  const [filter, setFilter] = React.useState(defaultFilter)
  const data = React.useMemo(() => selectModelAnalytics({ range, filter }), [range, filter])
  const facets = React.useMemo(() => facetsFor(range), [range])

  return (
    <div data-slot="model-analytics" className={cn("h-full min-h-0 w-full", className)} {...props}>
      <DashboardShell
        sidebar={
          <DashboardSidebar
            workspaces={sampleWorkspaces}
            sections={MODEL_ANALYTICS_SECTIONS}
            active={active}
            onActiveChange={setActive}
            usage={sampleUsage}
            user={sampleUser}
          />
        }
      >
        <DashboardShellHeader
          crumbs={["Acme AI", "Monitor", "Model analytics"]}
          actions={
            <Button variant="ghost" size="icon-sm" aria-label="Notifications" className="text-ink-3 hover:text-foreground">
              <BellIcon aria-hidden />
            </Button>
          }
        />
        <DashboardShellContent>
          <DashboardPageHeader
            title="Model analytics"
            description="What each model costs, how fast it answers and where the tokens go."
            className="@4xl/shell:flex-col @4xl/shell:items-stretch"
            toolbar={
              <div className="flex w-full flex-col items-start gap-2 @3xl/shell:flex-row">
                <DateRangePicker value={range} onValueChange={setRange} today={MODEL_ANALYTICS_TODAY} size="sm" className="h-8 bg-card" />
                <FilterBar
                  facets={facets}
                  value={filter}
                  onValueChange={setFilter}
                  searchPlaceholder="Search models and projects"
                  className="w-full flex-1 [&_[data-slot=input-group]]:bg-card [&_[data-slot=popover-trigger]]:bg-card [&_[role=group]>span]:bg-card"
                />
              </div>
            }
          />
          {data.empty ? (
            <DashboardPanel title="No usage">
              <Empty className="p-8">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <SearchXIcon />
                  </EmptyMedia>
                  <EmptyTitle>No requests match</EmptyTitle>
                  <EmptyDescription>Nothing was sent in this range with these filters. Try a wider range or clear a filter.</EmptyDescription>
                </EmptyHeader>
                <Button variant="secondary" size="sm" onClick={() => setFilter(EMPTY_FILTER)}>
                  Clear filters
                </Button>
              </Empty>
            </DashboardPanel>
          ) : (
            <div className="@container/ma flex flex-col gap-3">
              <MetricTabs
                metrics={data.metrics}
                title="Traffic"
                description={data.hasPrev ? "Against the previous period of the same length" : undefined}
                defaultCompare={data.hasPrev}
              />
              <div className="grid gap-3 @2xl/ma:grid-cols-2">
                <ModelUsage data={data.usage} defaultMeasure="cost" />
                <LatencyRange data={data.latency} target={LATENCY_TARGET} title={`Latency on ${data.latestDay}`} />
              </div>
              <div className="grid gap-3 @2xl/ma:grid-cols-2">
                <TokenBudget
                  data={data.budget}
                  limit={data.budgetLimit}
                  noun={["day", "days"]}
                  title="Daily token budget"
                  description={`${compact.format(data.budgetLimit)} tokens a day across the chosen projects`}
                />
                <ChangeSummary items={data.changes} description={data.hasPrev ? "Against the previous period" : "No earlier data to compare"} />
              </div>
              <BreakdownChart data={data.breakdown} defaultMeasure="cost" title="Where the spend goes" />
              <ModelAnalyticsRequests requests={data.requests} />
            </div>
          )}
        </DashboardShellContent>
      </DashboardShell>
    </div>
  )
}

export { ModelAnalytics }
export type { ModelAnalyticsProps }
