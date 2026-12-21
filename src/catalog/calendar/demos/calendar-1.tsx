"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"

const today = new Date(2026, 5, 17)

export default function CalendarDefault() {
  const [date, setDate] = React.useState<Date | undefined>(new Date(2026, 5, 19))

  return <Calendar today={today} mode="single" selected={date} onSelect={setDate} className="rounded-lg shadow-ring" />
}
