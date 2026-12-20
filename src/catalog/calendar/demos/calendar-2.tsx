"use client"

import * as React from "react"
import type { DateRange } from "react-day-picker"
import { addDays, format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"

export default function CalendarRange() {
  const [range, setRange] = React.useState<DateRange | undefined>(() => {
    const from = addDays(new Date(), -9)
    return { from, to: addDays(from, 6) }
  })

  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar mode="range" selected={range} onSelect={setRange} className="rounded-lg shadow-ring" />
      <span className="text-caption text-muted-foreground">
        {range?.from && range.to
          ? `Usage from ${format(range.from, "MMM d")} to ${format(range.to, "MMM d")}`
          : "Pick a start and end day"}
      </span>
    </div>
  )
}
