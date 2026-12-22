"use client"

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const data = [
  { month: "Jul", opus: 120, sonnet: 340, haiku: 210 },
  { month: "Aug", opus: 160, sonnet: 380, haiku: 190 },
  { month: "Sep", opus: 210, sonnet: 360, haiku: 240 },
  { month: "Oct", opus: 190, sonnet: 420, haiku: 260 },
  { month: "Nov", opus: 240, sonnet: 460, haiku: 230 },
]

const config = {
  opus: { label: "Opus", color: "var(--chart-1)" },
  sonnet: { label: "Sonnet", color: "var(--chart-2)" },
  haiku: { label: "Haiku", color: "var(--chart-3)" },
} satisfies ChartConfig

export default function ChartMono() {
  return (
    <ChartContainer config={config} mono className="h-60 w-full max-w-lg">
      <BarChart data={data} margin={{ top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="opus" fill="var(--color-opus)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="sonnet" fill="var(--color-sonnet)" radius={[4, 4, 0, 0]} />
        <Bar dataKey="haiku" fill="var(--color-haiku)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  )
}
