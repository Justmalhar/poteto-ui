"use client"

import * as React from "react"
import { AwaySummary } from "@/components/dashboard/away-summary"
import { AWAY_ITEMS } from "@/components/dashboard/away-summary-data"
import { Button } from "@/components/ui/button"

export default function AwaySummaryDashboard() {
  const [items, setItems] = React.useState(AWAY_ITEMS)
  const [round, setRound] = React.useState(0)
  const [dismissed, setDismissed] = React.useState(false)

  return (
    <div className="flex w-full max-w-[860px] flex-col items-center">
      {dismissed ? (
        <Button
          variant="secondary"
          onClick={() => {
            setItems(AWAY_ITEMS)
            setDismissed(false)
            setRound((r) => r + 1)
          }}
        >
          Show the summary again
        </Button>
      ) : (
        <AwaySummary
          key={round}
          items={items}
          away="4h 12m"
          since="13:05"
          limit={3}
          onAction={(item) => setItems((prev) => prev.filter((i) => i.id !== item.id))}
          onDismiss={() => setDismissed(true)}
        />
      )}
    </div>
  )
}
