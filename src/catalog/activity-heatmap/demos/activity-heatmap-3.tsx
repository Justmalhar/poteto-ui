"use client"

import { ActivityHeatmap } from "@/components/dashboard/activity-heatmap"
import { DAILY_RUNS } from "@/components/dashboard/activity-heatmap-data"

export default function ActivityHeatmapNarrow() {
  return (
    <div className="w-full max-w-[320px]">
      <ActivityHeatmap title="Commits by agents" data={DAILY_RUNS} noun={["commit", "commits"]} hue={5} />
    </div>
  )
}
