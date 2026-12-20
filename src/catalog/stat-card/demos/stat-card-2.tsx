"use client"

import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { STAT_SAMPLE } from "@/components/dashboard/stat-card-data"

export default function StatCardSparklines() {
  return (
    <div className="w-full max-w-[880px]">
      <StatGrid>
        {STAT_SAMPLE.map((stat) => (
          <StatCard key={stat.label} {...stat} deltaLabel="vs last week" />
        ))}
      </StatGrid>
    </div>
  )
}
