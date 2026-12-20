"use client"

import { Badge } from "@/components/ui/badge"
import { StatCard, StatGrid } from "@/components/dashboard/stat-card"

export default function StatCardFormats() {
  return (
    <div className="w-full max-w-[880px]">
      <StatGrid>
        <StatCard label="Success rate" value={0.964} format="percent" delta={0.012} />
        <StatCard label="Eval score" value={0.87} format="score" delta={0} deltaLabel="no change" />
        <StatCard label="Median run" value={14_300} format="duration" delta={0.18} lowerIsBetter />
        <StatCard label="Error rate" value={0.021} format="percent" delta={-0.22} lowerIsBetter action={<Badge variant="ok">Healthy</Badge>} />
      </StatGrid>
    </div>
  )
}
