"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { MetricValue, formatMetric, type MetricFormat } from "@/components/dashboard/stat-card"

type BreakdownItem = { id: string; label: string; value: number }

type CompactBreakdownProps = Omit<React.ComponentProps<"section">, "title"> & {
  items: BreakdownItem[]
  title?: React.ReactNode
  description?: React.ReactNode
  /** Controls on the title row, such as a period toggle. */
  action?: React.ReactNode
  format?: MetricFormat
  /** Defaults to the sum of the items. */
  total?: number
  /** Swap the chart hues for ink strengths. */
  mono?: boolean
}

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const pct = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })
const MONO = [100, 76, 54, 36, 22].map((n) => `color-mix(in srgb, var(--foreground) ${n}%, var(--card))`)

function CompactBreakdown({ items, title = "Breakdown", description, action, format = "number", total, mono = false, ...props }: CompactBreakdownProps) {
  const reduce = useReducedMotion()
  const transition = reduce ? { duration: 0 } : SNAPPY
  const sum = total ?? items.reduce((s, item) => s + item.value, 0)
  // Colour follows the item, not its rank, so a row keeps its hue while it moves.
  const color = (id: string) => {
    const i = Math.max(0, items.findIndex((item) => item.id === id)) % 5
    return mono ? MONO[i] : `var(--chart-${i + 1})`
  }
  const ranked = [...items].sort((a, b) => b.value - a.value)
  const summary = ranked.map((item) => `${item.label} ${pct.format(sum ? item.value / sum : 0)}`).join(", ")

  return (
    <DashboardPanel title={title} description={description} action={action} {...props}>
      <MetricValue value={sum} format={format} className="text-heading font-medium @md/panel:text-figure" />
      <div role="img" aria-label={`Share of total: ${summary}`} className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full empty:bg-track">
        {ranked.filter((item) => item.value > 0).map((item) => (
          <motion.span
            key={item.id}
            layout
            transition={transition}
            className="h-full min-w-0.5"
            style={{ width: `${sum ? (item.value / sum) * 100 : 0}%`, background: color(item.id) }}
          />
        ))}
      </div>
      <ol className="flex flex-col">
        {ranked.map((item, rank) => (
          <motion.li
            key={item.id}
            layout="position"
            transition={transition}
            className="flex h-9 min-w-0 items-center gap-2.5 text-ui shadow-[inset_0_-1px_0_var(--border)] last:shadow-none"
          >
            <span className="w-4 shrink-0 text-caption text-muted-foreground tabular-nums">{rank + 1}</span>
            <span aria-hidden className="size-2 shrink-0 rounded-dot" style={{ background: color(item.id) }} />
            <span className="min-w-0 flex-1 truncate">{item.label}</span>
            <MetricValue value={item.value} format={format} className="tabular-nums" />
            <span className="w-10 shrink-0 text-right text-caption text-muted-foreground tabular-nums">
              {pct.format(sum ? item.value / sum : 0)}
            </span>
          </motion.li>
        ))}
      </ol>
      <span className="sr-only" aria-live="polite">
        Total {formatMetric(sum, format)}, led by {ranked[0]?.label}
      </span>
    </DashboardPanel>
  )
}

export { CompactBreakdown }
export type { CompactBreakdownProps, BreakdownItem }
