"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import type { ComplaintTheme } from "@/components/dashboard/feedback-analytics-data"
import { StatDelta } from "@/components/dashboard/stat-card"

const num = new Intl.NumberFormat("en-US")
const pct = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 0 })

/** Complaint themes ranked by volume, each with its share of all complaints and quotes behind a disclosure. */
function FeedbackAnalyticsThemes({ themes, defaultOpen }: { themes: ComplaintTheme[]; defaultOpen?: string }) {
  const total = themes.reduce((n, t) => n + t.count, 0)
  const top = Math.max(...themes.map((t) => t.count))
  return (
    <DashboardPanel title="Top complaints" description={`${num.format(total)} low ratings with a comment, grouped by theme`}>
      <Accordion defaultValue={defaultOpen ? [defaultOpen] : []} className="-mx-2 gap-0.5">
        {themes.map((t, i) => (
          <AccordionItem key={t.id} value={t.id} className="rounded-md">
            <AccordionTrigger className="min-h-0 items-start gap-3 rounded-md px-2 py-2.5 text-ui **:data-[slot=accordion-trigger-icon]:mt-0.5 **:data-[slot=accordion-trigger-icon]:ml-0">
              <span className="w-4 shrink-0 pt-px text-caption text-muted-foreground tabular-nums">{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-medium">{t.label}</span>
                  <span className="shrink-0 text-caption text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground">{num.format(t.count)}</span> {pct.format(t.count / total)}
                  </span>
                </span>
                <span className="flex items-center gap-3">
                  <span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
                    <span className="block h-full rounded-full bg-foreground" style={{ width: `${(t.count / top) * 100}%` }} />
                  </span>
                  <StatDelta delta={t.delta} lowerIsBetter className="w-14 shrink-0 justify-end" />
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="flex flex-col gap-1.5 pr-2 pb-3 pl-9">
              {t.quotes.map((q) => (
                <blockquote key={q} className="rounded-sm bg-wash px-3 py-2 text-ui text-foreground">
                  {q}
                </blockquote>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </DashboardPanel>
  )
}

export { FeedbackAnalyticsThemes }
