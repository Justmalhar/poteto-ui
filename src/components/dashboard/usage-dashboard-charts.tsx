"use client"

import * as React from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { MODELS, type TokenPoint } from "@/components/dashboard/usage-dashboard-data"

const config = Object.fromEntries(MODELS.map((m, i) => [m.key, { label: m.label, color: `var(--chart-${i + 1})` }])) satisfies ChartConfig

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
})
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
})

function TokensByModelChart({ data }: { data: TokenPoint[] }) {
  const id = React.useId().replace(/:/g, "")
  return (
    <ChartContainer config={config} className="aspect-auto h-69 w-full">
      <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
        <defs>
          {MODELS.map((m) => (
            <linearGradient key={m.key} id={`${id}-${m.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={`var(--color-${m.key})`} stopOpacity={0.45} />
              <stop offset="95%" stopColor={`var(--color-${m.key})`} stopOpacity={0.08} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} interval="equidistantPreserveStart" minTickGap={24} />
        <YAxis tickLine={false} axisLine={false} width={44} tickFormatter={(v: number) => compact.format(v)} />
        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
        <ChartLegend content={<ChartLegendContent />} />
        {MODELS.map((m) => (
          <Area
            key={m.key}
            dataKey={m.key}
            stackId="tokens"
            type="monotone"
            fill={`url(#${id}-${m.key})`}
            stroke={`var(--color-${m.key})`}
            strokeWidth={1.5}
            animationDuration={820}
          />
        ))}
      </AreaChart>
    </ChartContainer>
  )
}

function SpendByModelChart({ data }: { data: { key: string; model: string; spend: number; fill: string }[] }) {
  return (
    <>
      <ChartContainer config={{ spend: { label: "Spend" }, ...config }} className="aspect-auto h-44 w-full">
        <BarChart data={data} layout="vertical" margin={{ left: 0, right: 12, top: 0, bottom: 0 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="key"
            tickLine={false}
            axisLine={false}
            width={96}
            tickFormatter={(k: string) => MODELS.find((m) => m.key === k)?.label ?? k}
          />
          <ChartTooltip
            cursor={false}
            content={
              <ChartTooltipContent
                nameKey="key"
                hideLabel
                formatter={(v, _name, item) => (
                  <>
                    <span className="size-2 shrink-0 rounded-dot" style={{ background: item.payload?.fill }} />
                    <span className="text-muted-foreground">{item.payload?.model}</span>
                    <span className="ml-auto font-mono text-foreground tabular-nums">{usd.format(Number(v))}</span>
                  </>
                )}
              />
            }
          />
          <Bar dataKey="spend" radius={[0, 6, 6, 0]} barSize={20} />
        </BarChart>
      </ChartContainer>
      <ul className="flex flex-col gap-2 text-caption">
        {data.map((d, i) => (
          <li key={d.key} className="flex items-center gap-2">
            <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: `var(--chart-${i + 1})` }} />
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{d.model}</span>
            <span className="tabular-nums">{usd.format(d.spend)}</span>
          </li>
        ))}
      </ul>
    </>
  )
}

export { TokensByModelChart, SpendByModelChart }
