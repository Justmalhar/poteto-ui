"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"

export default function CalendarDropdowns() {
  const [month, setMonth] = React.useState(() => new Date())

  return (
    <Calendar
      mode="single"
      month={month}
      onMonthChange={setMonth}
      captionLayout="dropdown"
      startMonth={new Date(2024, 0)}
      endMonth={new Date(2027, 11)}
      className="rounded-lg shadow-ring"
    />
  )
}
