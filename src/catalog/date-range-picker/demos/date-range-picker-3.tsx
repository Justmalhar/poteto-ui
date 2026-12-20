"use client"

import { DateRangePicker } from "@/components/ui/date-range-picker"

const today = new Date(Date.UTC(2026, 11, 20))

export default function DateRangePickerSingleMonth() {
  return <DateRangePicker today={today} numberOfMonths={1} presets={false} showCompare={false} placeholder="Pick the report days" />
}
