"use client"

import { AskDashboard } from "@/components/templates/ask-dashboard"
import { HARBOR, HARD_TILES, HARD_TURNS, useHarbor } from "@/catalog/ask-dashboard/use-harbor"

export default function AskDashboardTrouble() {
  const demo = useHarbor({ turns: HARD_TURNS, tiles: HARD_TILES })
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AskDashboard {...HARBOR} {...demo} />
    </div>
  )
}
