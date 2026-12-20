"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"
import { differenceInCalendarDays } from "date-fns"
import { Calendar } from "@/components/ui/calendar"

export default function CalendarRange() {
  const [range, setRange] = React.useState<DateRange | undefined>(() => {
    const now = new Date()
    return { from: new Date(now.getFullYear(), now.getMonth(), 8), to: new Date(now.getFullYear(), now.getMonth(), 14) }
  })
  const days = range?.from && range.to ? differenceInCalendarDays(range.to, range.from) + 1 : 0

  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar mode="range" selected={range} onSelect={setRange} className="rounded-lg shadow-ring" />
      <span className="text-caption text-muted-foreground tabular-nums">
        {days ? `Usage report for ${days} ${days === 1 ? "day" : "days"}` : "Pick a start and end day"}
      </span>
    </div>
  )
}
