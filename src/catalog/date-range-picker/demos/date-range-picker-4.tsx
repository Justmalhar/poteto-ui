"use client"

import { DateRangePicker } from "@/components/ui/date-range-picker"

const today = new Date(Date.UTC(2026, 11, 20))

export default function DateRangePickerDisabled() {
  return (
    <div className="flex flex-col items-start gap-2">
      <DateRangePicker disabled today={today} defaultValue={{ from: new Date(Date.UTC(2026, 9, 1)), to: new Date(Date.UTC(2026, 11, 31)) }} />
      <p className="px-3 text-caption text-muted-foreground">Locked to the billing quarter by your admin.</p>
    </div>
  )
}
