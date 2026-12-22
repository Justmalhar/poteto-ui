"use client"

import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const data = [
  { hour: "09:00", firstToken: 420, full: 2900 },
  { hour: "10:00", firstToken: 380, full: 3100 },
  { hour: "11:00", firstToken: 510, full: 3600 },
  { hour: "12:00", firstToken: 640, full: 4200 },
  { hour: "13:00", firstToken: 470, full: 3300 },
  { hour: "14:00", firstToken: 360, full: 2700 },
]

const config = {
  firstToken: { label: "First token (ms)", color: "var(--chart-1)" },
  full: { label: "Full reply (ms)", color: "var(--chart-5)" },
} satisfies ChartConfig

export default function ChartLatency() {
  return (
    <ChartContainer config={config} className="h-60 w-full max-w-lg">
      <LineChart data={data} margin={{ left: 20, right: 20, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="hour" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" />
        <YAxis yAxisId="first" hide />
        <YAxis yAxisId="full" hide orientation="right" />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Line yAxisId="first" dataKey="firstToken" stroke="var(--color-firstToken)" strokeWidth={2} dot={false} type="monotone" animationDuration={820} />
        <Line yAxisId="full" dataKey="full" stroke="var(--color-full)" strokeWidth={2} dot={false} type="monotone" animationDuration={820} />
      </LineChart>
    </ChartContainer>
  )
}
