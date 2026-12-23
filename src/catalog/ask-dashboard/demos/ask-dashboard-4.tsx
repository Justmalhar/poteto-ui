"use client"

import { AskDashboard } from "@/components/templates/ask-dashboard"
import { HARBOR, QUESTIONS, TILES, TURNS, useHarbor } from "@/catalog/ask-dashboard/use-harbor"

export default function AskDashboardPhone() {
  const demo = useHarbor({ turns: TURNS.slice(0, 1), tiles: TILES })
  return (
    <div className="h-[720px] w-full max-w-[1200px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <AskDashboard {...HARBOR} suggestions={QUESTIONS} defaultPane="board" {...demo} />
      </div>
    </div>
  )
}
