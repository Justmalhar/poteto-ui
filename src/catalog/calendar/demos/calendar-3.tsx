"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"

const today = new Date(2026, 5, 17)

export default function CalendarDisabled() {
  const [date, setDate] = React.useState<Date>()

  return (
    <div className="flex flex-col items-center gap-2">
      <Calendar
        mode="single"
        today={today}
        selected={date}
        onSelect={setDate}
        disabled={[{ before: today }, { dayOfWeek: [0, 6] }]}
        className="rounded-lg shadow-ring"
      />
      <span className="text-caption text-muted-foreground">Agent runs can be scheduled on weekdays from today.</span>
    </div>
  )
}
