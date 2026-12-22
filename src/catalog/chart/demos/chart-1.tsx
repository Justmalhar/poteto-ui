"use client"

import { Bar, BarChart, BarStack, CartesianGrid, XAxis } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartStackSegment,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const data = [
  { day: "Mon", chat: 41, files: 22, tools: 12 },
  { day: "Tue", chat: 52, files: 18, tools: 20 },
  { day: "Wed", chat: 38, files: 30, tools: 16 },
  { day: "Thu", chat: 64, files: 26, tools: 24 },
  { day: "Fri", chat: 58, files: 34, tools: 19 },
  { day: "Sat", chat: 22, files: 9, tools: 6 },
  { day: "Sun", chat: 18, files: 7, tools: 4 },
]

const config = {
  chat: { label: "Chat", color: "var(--chart-1)" },
  files: { label: "Files", color: "var(--chart-2)" },
  tools: { label: "Tools", color: "var(--chart-3)" },
} satisfies ChartConfig

export default function ChartStackedBars() {
  return (
    <ChartContainer config={config} className="h-60 w-full max-w-lg">
      <BarChart data={data} margin={{ left: 0, right: 0, top: 8 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <BarStack radius={4}>
          <Bar dataKey="chat" shape={ChartStackSegment} fill="var(--color-chat)" />
          <Bar dataKey="files" shape={ChartStackSegment} fill="var(--color-files)" />
          <Bar dataKey="tools" shape={ChartStackSegment} fill="var(--color-tools)" />
        </BarStack>
      </BarChart>
    </ChartContainer>
  )
}
