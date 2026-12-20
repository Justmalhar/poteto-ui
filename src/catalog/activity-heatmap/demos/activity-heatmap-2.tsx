"use client"

import { ActivityHeatmap } from "@/components/dashboard/activity-heatmap"
import { HOURLY_RUNS } from "@/components/dashboard/activity-heatmap-data"

export default function ActivityHeatmapHours() {
  return (
    <div className="w-full max-w-[640px]">
      <ActivityHeatmap title="When agents run" description="Average week, by hour in UTC" mode="hours" data={HOURLY_RUNS} hue={3} />
    </div>
  )
}
