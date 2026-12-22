"use client"

import { Pie, PieChart } from "recharts"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const data = [
  { kind: "chat", tokens: 61200, fill: "var(--color-chat)" },
  { kind: "files", tokens: 38400, fill: "var(--color-files)" },
  { kind: "tools", tokens: 22100, fill: "var(--color-tools)" },
  { kind: "system", tokens: 9300, fill: "var(--color-system)" },
  { kind: "memory", tokens: 6800, fill: "var(--color-memory)" },
]

const config = {
  tokens: { label: "Tokens" },
  chat: { label: "Chat", color: "var(--chart-1)" },
  files: { label: "Files", color: "var(--chart-2)" },
  tools: { label: "Tools", color: "var(--chart-3)" },
  system: { label: "System", color: "var(--chart-4)" },
  memory: { label: "Memory", color: "var(--chart-5)" },
} satisfies ChartConfig

const total = data.reduce((sum, d) => sum + d.tokens, 0)

export default function ChartContextDonut() {
  return (
    <div className="relative w-full max-w-xs">
      <ChartContainer config={config} className="aspect-square w-full">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent nameKey="kind" hideLabel />} />
          <Pie data={data} dataKey="tokens" nameKey="kind" innerRadius="58%" outerRadius="80%" paddingAngle={2} strokeWidth={0} animationDuration={820} />
          <ChartLegend content={<ChartLegendContent nameKey="kind" />} />
        </PieChart>
      </ChartContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[calc(50%-14px)] flex -translate-y-1/2 flex-col items-center">
        <span className="text-heading font-medium tabular-nums">{Math.round(total / 1000)}k</span>
        <span className="text-caption text-muted-foreground">tokens in context</span>
      </div>
    </div>
  )
}
