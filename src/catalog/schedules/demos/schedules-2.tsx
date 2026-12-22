"use client"

import { Schedules } from "@/components/dashboard/schedules"
import { ABROAD, useSchedules } from "../sample"

export default function SchedulesZones() {
  return (
    <div className="w-full max-w-[920px]">
      <Schedules title="Sales schedules" defaultOpen="abroad" {...useSchedules(ABROAD)} />
    </div>
  )
}
