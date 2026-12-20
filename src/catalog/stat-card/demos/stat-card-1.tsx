"use client"

import { StatCard, StatGrid } from "@/components/dashboard/stat-card"
import { STAT_SAMPLE } from "@/components/dashboard/stat-card-data"

export default function StatCardRow() {
  return (
    <div className="w-full max-w-[880px]">
      <StatGrid>
        {STAT_SAMPLE.map((stat) => (
          <StatCard key={stat.label} {...stat} series={undefined} />
        ))}
      </StatGrid>
    </div>
  )
}
