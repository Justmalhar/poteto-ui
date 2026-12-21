"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"

const today = new Date(2026, 5, 17)

export default function CalendarDropdowns() {
  const [month, setMonth] = React.useState(today)

  return (
    <Calendar
      mode="single"
      today={today}
      month={month}
      onMonthChange={setMonth}
      captionLayout="dropdown"
      startMonth={new Date(2024, 0)}
      endMonth={new Date(2027, 11)}
      className="rounded-lg shadow-ring"
    />
  )
}
