"use client"

import { MissionControl } from "@/components/dashboard/mission-control"

export default function MissionControlDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <MissionControl />
    </div>
  )
}
