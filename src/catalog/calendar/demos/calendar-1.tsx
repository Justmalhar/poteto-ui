"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"

export default function CalendarDefault() {
  const [date, setDate] = React.useState<Date | undefined>(() => {
    const d = new Date()
    d.setDate(d.getDate() + 2)
    return d
  })

  return <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-lg shadow-ring" />
}
