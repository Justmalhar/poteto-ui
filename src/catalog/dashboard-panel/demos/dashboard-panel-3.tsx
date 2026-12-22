"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"

const Latency = () => (
  <>
    <p className="text-figure font-medium">1.9s</p>
    <p className="text-ui text-muted-foreground">Slowest route is Refund lookup at 4.2s, up from 3.1s last week.</p>
    <div aria-hidden className="h-20" />
  </>
)

export default function DashboardPanelStates() {
  const [retry, setRetry] = React.useState<"failed" | "retrying" | "ready">("failed")

  React.useEffect(() => {
    if (retry !== "retrying") return
    const timer = setTimeout(() => setRetry("ready"), 1400)
    return () => clearTimeout(timer)
  }, [retry])

  return (
    <div className="@container w-full max-w-[720px]">
      <div className="grid gap-4 @xl:grid-cols-2">
        <DashboardPanel title="Requests" description="Last 24 hours" state="loading">
          <Latency />
        </DashboardPanel>
        <DashboardPanel
          title="Median latency"
          description="Last 24 hours"
          state={
            retry === "ready"
              ? "ready"
              : {
                  type: "failed",
                  title: "Latency did not load",
                  reason: "The metrics service timed out after 30 seconds.",
                  retrying: retry === "retrying",
                  onRetry: () => setRetry("retrying"),
                }
          }
        >
          <Latency />
        </DashboardPanel>
        <DashboardPanel
          title="Answer ratings"
          description="Last 24 hours"
          className="@xl:col-span-2"
          state={{
            type: "empty",
            title: "No ratings yet",
            description: "Ratings appear once people can vote on answers.",
            action: (
              <Button size="sm" variant="secondary">
                Turn on ratings
              </Button>
            ),
          }}
        >
          <Latency />
        </DashboardPanel>
      </div>
    </div>
  )
}
