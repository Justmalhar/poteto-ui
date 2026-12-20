"use client"

import * as React from "react"
import { RotateCwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { STAT_SAMPLE } from "@/components/dashboard/stat-card-data"

export default function StatCardLoading() {
  const [loading, setLoading] = React.useState(true)
  const [round, setRound] = React.useState(0)
  return (
    <div className="flex w-full max-w-[880px] flex-col items-start gap-3">
      <Button
        variant="secondary"
        size="sm"
        className="bg-card"
        onClick={() => {
          if (loading) {
            setLoading(false)
            setRound((r) => r + 1)
          } else setLoading(true)
        }}
      >
        <RotateCwIcon data-icon="inline-start" aria-hidden />
        {loading ? "Finish loading" : "Reload"}
      </Button>
      <StatGrid>
        {STAT_SAMPLE.map((stat) => (
          <StatCard
            key={stat.label}
            {...stat}
            value={stat.value * (1 + round * 0.03)}
            loading={loading}
          />
        ))}
      </StatGrid>
    </div>
  )
}
