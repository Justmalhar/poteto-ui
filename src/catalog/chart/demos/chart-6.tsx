"use client"

import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const data = [
  { day: "Mon", input: 182, output: 64 },
  { day: "Tue", input: 205, output: 81 },
  { day: "Wed", input: 168, output: 72 },
  { day: "Thu", input: 241, output: 98 },
  { day: "Fri", input: 226, output: 90 },
  { day: "Sat", input: 112, output: 41 },
  { day: "Sun", input: 96, output: 35 },
]

const config = {
  input: { label: "Input tokens (k)", color: "var(--chart-1)" },
  output: { label: "Output tokens (k)", color: "var(--chart-2)" },
} satisfies ChartConfig

export default function ChartGradientArea() {
  return (
    <ChartContainer config={config} className="h-60 w-full max-w-lg">
      <AreaChart data={data} margin={{ left: 16, right: 16, top: 8 }}>
        <defs>
          {Object.keys(config).map((key) => (
            <linearGradient key={key} id={`fill-${key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.5} />
              <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.05} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} interval="preserveStartEnd" />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Area dataKey="input" type="monotone" fill="url(#fill-input)" stroke="var(--color-input)" strokeWidth={2} animationDuration={820} />
        <Area dataKey="output" type="monotone" fill="url(#fill-output)" stroke="var(--color-output)" strokeWidth={2} animationDuration={820} />
      </AreaChart>
    </ChartContainer>
  )
}
