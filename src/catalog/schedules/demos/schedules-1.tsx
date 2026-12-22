"use client"

import { Schedules } from "@/components/dashboard/schedules"
import { JOBS, useSchedules } from "../sample"

export default function SchedulesOverview() {
  return (
    <div className="w-full max-w-[920px]">
      <Schedules {...useSchedules(JOBS)} />
    </div>
  )
}
