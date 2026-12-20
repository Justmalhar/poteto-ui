"use client"

import { MissionControl } from "@/components/dashboard/mission-control"
import { MISSION_CONTROL_QUIET } from "@/components/dashboard/mission-control-data"

export default function MissionControlQuiet() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <MissionControl data={MISSION_CONTROL_QUIET} />
    </div>
  )
}
