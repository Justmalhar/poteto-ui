"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"

export default function CalendarDefault() {
  // Two days from today, or two days back near the month's end, so the pick
  // always shares the visible month with the today ring.
  const [date, setDate] = React.useState<Date | undefined>(() => {
    const d = new Date()
    d.setDate(d.getDate() + (d.getDate() > 26 ? -2 : 2))
    return d
  })

  return <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-lg shadow-ring" />
}
