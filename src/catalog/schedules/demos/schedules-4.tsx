"use client"

import { Schedules } from "@/components/dashboard/schedules"
import { MANY, useSchedules } from "../sample"

export default function SchedulesMany() {
  return (
    <div className="w-full max-w-[920px]">
      <Schedules title="Every team" {...useSchedules(MANY)} />
    </div>
  )
}
