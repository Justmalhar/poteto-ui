"use client"

import * as React from "react"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { Sparkline } from "@/components/dashboard/stat-card-sparkline"
import { MetricValue, StatDelta, deltaTone, type MetricFormat } from "@/components/dashboard/stat-card"

type ChangeItem = {
  id: string
  label: string
  value: number
  format?: MetricFormat
  /** Change against the previous period, as a fraction. */
  delta: number
  lowerIsBetter?: boolean
  /** Recent values for the trend line, oldest first. */
  series?: readonly number[]
}

type ChangeSummaryProps = Omit<React.ComponentProps<"section">, "title"> & {
  items: ChangeItem[]
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
}

const TONE_COLOR = {
  good: "var(--color-ok)",
  bad: "var(--destructive)",
  flat: "color-mix(in srgb, var(--foreground) 36%, var(--card))",
} as const

function ChangeSummary({ items, title = "What moved", description, action, ...props }: ChangeSummaryProps) {
  return (
    <DashboardPanel title={title} description={description} action={action} {...props}>
      <ul className="grid grid-cols-[minmax(0,1fr)_auto_minmax(4.5rem,auto)] gap-x-3 @sm/panel:grid-cols-[minmax(0,1fr)_4rem_auto_minmax(4.5rem,auto)]">
        {items.map((item) => {
          const tone = deltaTone(item.delta, item.lowerIsBetter)
          return (
            <li
              key={item.id}
              className="col-span-full grid h-11 grid-cols-subgrid items-center shadow-[inset_0_-1px_0_var(--border)] last:shadow-none"
            >
              <span className="truncate text-ui text-muted-foreground">{item.label}</span>
              {item.series ? (
                <Sparkline series={item.series} color={TONE_COLOR[tone]} area={false} className="hidden h-5 @sm/panel:block" />
              ) : (
                <span className="hidden @sm/panel:block" />
              )}
              <MetricValue value={item.value} format={item.format} className="justify-self-end text-ui font-medium" />
              <StatDelta delta={item.delta} lowerIsBetter={item.lowerIsBetter} className="justify-self-end" />
            </li>
          )
        })}
      </ul>
    </DashboardPanel>
  )
}

export { ChangeSummary }
export type { ChangeSummaryProps, ChangeItem }
