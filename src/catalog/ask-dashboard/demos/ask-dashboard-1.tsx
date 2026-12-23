"use client"

import { AskDashboard } from "@/components/templates/ask-dashboard"
import { HARBOR, QUESTIONS, TILES, TURNS, useHarbor } from "@/catalog/ask-dashboard/use-harbor"

export default function AskDashboardDefault() {
  const demo = useHarbor({ turns: TURNS, tiles: TILES })
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AskDashboard {...HARBOR} suggestions={QUESTIONS} {...demo} />
    </div>
  )
}
