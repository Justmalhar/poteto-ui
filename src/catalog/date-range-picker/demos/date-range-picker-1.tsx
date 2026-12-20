"use client"

import { DateRangePicker } from "@/components/ui/date-range-picker"

const today = new Date(Date.UTC(2026, 11, 20))

export default function DateRangePickerPresets() {
  return <DateRangePicker today={today} defaultValue={{ from: new Date(Date.UTC(2026, 11, 14)), to: today }} />
}
