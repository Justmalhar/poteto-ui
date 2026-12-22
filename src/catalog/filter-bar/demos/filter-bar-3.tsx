"use client"

import * as React from "react"
import { BookmarkIcon, CalendarIcon, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { FilterBar, type FilterFacet, type FilterValue } from "@/components/dashboard/filter-bar"

const FACETS: FilterFacet[] = [
  {
    id: "owner",
    label: "Owner",
    icon: UserIcon,
    options: [
      { value: "maya", label: "Maya Chen", count: 41 },
      { value: "tomas", label: "Tomas Okafor", count: 27 },
      { value: "priya", label: "Priya Raman", count: 18 },
      { value: "leo", label: "Leo Martins", count: 9 },
      { value: "ops", label: "Ops bot", count: 112 },
    ],
  },
  {
    id: "window",
    label: "Window",
    icon: CalendarIcon,
    options: [
      { value: "1h", label: "Last hour", count: 14 },
      { value: "24h", label: "Last 24 hours", count: 207 },
      { value: "7d", label: "Last 7 days", count: 1284 },
    ],
  },
]

export default function FilterBarSaved() {
  const [value, setValue] = React.useState<FilterValue>({ query: "timeout", facets: { owner: ["maya", "tomas", "priya"], window: ["24h"] } })
  return (
    <DashboardPanel title="Saved view" description="Chips show what is applied and remove it in one press" className="w-full max-w-[720px]">
      <FilterBar facets={FACETS} value={value} onValueChange={setValue} searchPlaceholder="Search errors">
        <Button variant="ghost" size="sm" className="h-8">
          <BookmarkIcon data-icon="inline-start" />
          Save view
        </Button>
      </FilterBar>
    </DashboardPanel>
  )
}
