"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"
import { differenceInCalendarDays } from "date-fns"
import { Calendar } from "@/components/ui/calendar"

const today = new Date(2026, 5, 5)

export default function CalendarRange() {
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(2026, 5, 8),
    to: new Date(2026, 5, 14),
  })
  const days = range?.from && range.to ? differenceInCalendarDays(range.to, range.from) + 1 : 0

  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar today={today} mode="range" selected={range} onSelect={setRange} className="rounded-lg shadow-ring" />
      <span className="text-caption text-muted-foreground tabular-nums">
        {days ? `Usage report for ${days} ${days === 1 ? "day" : "days"}` : "Pick a start and end day"}
      </span>
    </div>
  )
}
