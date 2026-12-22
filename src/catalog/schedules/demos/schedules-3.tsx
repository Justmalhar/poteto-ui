"use client"

import { Schedules } from "@/components/dashboard/schedules"
import { JOBS, useSchedules } from "../sample"

const twelve = (time: string) => {
  const [hours, minutes] = time.split(":")
  return `${Number(hours) % 12 || 12}${minutes === "00" ? "" : `:${minutes}`} ${Number(hours) < 12 ? "am" : "pm"}`
}

export default function SchedulesNarrow() {
  return (
    <div className="w-full max-w-[360px]">
      <Schedules formatTime={twelve} {...useSchedules(JOBS)} />
    </div>
  )
}
