"use client"

import { Bar, BarChart, XAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"

const data = [
  { week: "W1", spend: 18 },
  { week: "W2", spend: 24 },
  { week: "W3", spend: 21 },
  { week: "W4", spend: 39 },
]

const config = { spend: { label: "Spend ($)", color: "var(--chart-1)" } } satisfies ChartConfig

export default function ChartAnswerCard() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <p className="text-prose">Your team spent $102 this month. Week 4 jumped after the docs import ran.</p>
      <div className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-ring">
        <div className="flex items-baseline justify-between">
          <span className="text-label font-medium">API spend</span>
          <span className="text-figure font-medium">$102</span>
        </div>
        <ChartContainer config={config} className="aspect-auto h-32 w-full">
          <BarChart data={data} margin={{ top: 4, left: 0, right: 0 }}>
            <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={6} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent hideIndicator />} />
            <Bar dataKey="spend" fill="var(--color-spend)" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  )
}
