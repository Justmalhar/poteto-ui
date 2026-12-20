"use client"

import * as React from "react"
import { DateRangePicker, type DateRangePickerValue } from "@/components/ui/date-range-picker"

const today = new Date(Date.UTC(2026, 11, 20))

export default function DateRangePickerCompare() {
  const [range, setRange] = React.useState<DateRangePickerValue>({
    from: new Date(Date.UTC(2026, 10, 21)),
    to: today,
    compare: true,
  })
  return (
    <div className="flex flex-col items-start gap-3">
      <DateRangePicker today={today} value={range} onValueChange={setRange} />
      <p className="px-3 text-caption text-muted-foreground">Spend is shown against the period before it.</p>
    </div>
  )
}
