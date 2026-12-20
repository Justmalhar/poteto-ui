"use client"

import * as React from "react"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const VALUES = { "7d": "48,210", "30d": "201,884" } as const

export default function DashboardPanelControls() {
  const [range, setRange] = React.useState<keyof typeof VALUES>("7d")
  return (
    <div className="w-full max-w-[480px]">
      <DashboardPanel
        title="Requests"
        description="Across every project and key"
        action={
          <ToggleGroup
            value={[range]}
            onValueChange={(next) => next[0] && setRange(next[0] as keyof typeof VALUES)}
            aria-label="Range"
          >
            <ToggleGroupItem value="7d" size="sm">7d</ToggleGroupItem>
            <ToggleGroupItem value="30d" size="sm">30d</ToggleGroupItem>
          </ToggleGroup>
        }
      >
        <p className="text-figure font-medium tabular-nums">{VALUES[range]}</p>
      </DashboardPanel>
    </div>
  )
}
