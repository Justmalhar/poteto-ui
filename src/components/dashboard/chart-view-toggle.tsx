"use client"

import type * as React from "react"
import { TableIcon } from "lucide-react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

type ChartView = "chart" | "table"

/** Swaps a chart for its rows. Sits in the panel's action slot. */
function ChartViewToggle({ view, onViewChange, icon }: { view: ChartView; onViewChange: (view: ChartView) => void; /** Icon for the chart side. */ icon: React.ReactNode }) {
  return (
    <ToggleGroup aria-label="View" size="sm" value={[view]} onValueChange={(next) => next[0] && onViewChange(next[0] as ChartView)}>
      <ToggleGroupItem value="chart" aria-label="Chart" className="px-0">
        {icon}
      </ToggleGroupItem>
      <ToggleGroupItem value="table" aria-label="Table" className="px-0">
        <TableIcon />
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

export { ChartViewToggle }
export type { ChartView }
