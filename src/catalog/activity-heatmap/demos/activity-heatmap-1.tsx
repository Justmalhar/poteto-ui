"use client"

import { ActivityHeatmap } from "@/components/dashboard/activity-heatmap"
import { DAILY_RUNS } from "@/components/dashboard/activity-heatmap-data"

export default function ActivityHeatmapDays() {
  return (
    <div className="w-full max-w-[640px]">
      <ActivityHeatmap title="Agent runs" description="Last 26 weeks" data={DAILY_RUNS} />
    </div>
  )
}
