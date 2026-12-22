"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CircleAlertIcon, CircleCheckIcon, CircleXIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type AwayGroup = "needs" | "failed" | "done"

type AwayItem = { id: string; group: AwayGroup; title: string; meta?: string }

const GROUPS: { id: AwayGroup; label: string; action: string; icon: React.ComponentType<{ className?: string }>; tone: string }[] = [
  { id: "needs", label: "Needs you", action: "Review", icon: CircleAlertIcon, tone: "text-warn" },
  { id: "failed", label: "Failed", action: "Retry", icon: CircleXIcon, tone: "text-destructive" },
  { id: "done", label: "Done", action: "View", icon: CircleCheckIcon, tone: "text-ok" },
]

type AwaySummaryProps = Omit<React.ComponentProps<"section">, "title"> & {
  items: AwayItem[]
  /** How long the person was gone, written as a fixed string such as "4h 12m". */
  away: string
  /** When they left, written as a fixed string such as "13:05". */
  since?: string
  /** Items listed per group; the rest are counted. */
  limit?: number
  /** Draw a hairline ring, for a card on a same-tone background such as a chat thread. */
  stroke?: boolean
  onAction?: (item: AwayItem) => void
  onDismiss?: () => void
}

function AwaySummary({ items, away, since, limit = 2, stroke = false, onAction, onDismiss, className, ...props }: AwaySummaryProps) {
  const [open, setOpen] = React.useState(true)
  const reduce = useReducedMotion()
  const id = React.useId()

  return (
    <AnimatePresence initial={false} onExitComplete={onDismiss}>
      {open && (
        <motion.div
          key="away"
          exit={reduce ? { opacity: 0, transition: { duration: 0.16 } } : { opacity: 0, scale: 0.97, transition: { duration: 0.22, ease: [0.55, 0, 0.75, 0.4] } }}
          className="@container/away w-full"
        >
          <section
            data-slot="away-summary"
            aria-labelledby={id}
            className={cn("flex flex-col gap-4 rounded-lg bg-card p-4 @md/away:p-5", stroke && "shadow-ring", className)}
            {...props}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id={id} className="text-label font-medium">
                  While you were away
                </h2>
                <p className="mt-0.5 text-caption text-muted-foreground">
                  {away} away{since && `, since ${since}`}
                </p>
              </div>
              <Button variant="ghost" size="icon-sm" aria-label="Dismiss summary" className="-mt-1 -mr-1 text-ink-3 hover:text-foreground" onClick={() => setOpen(false)}>
                <XIcon />
              </Button>
            </div>

            <div className="grid gap-4 @2xl/away:grid-cols-3 @2xl/away:gap-5">
              {GROUPS.map((group) => {
                const all = items.filter((i) => i.group === group.id)
                const top = all.slice(0, limit)
                const Icon = group.icon
                return (
                  <section key={group.id} aria-label={`${group.label}, ${all.length}`} className="flex min-w-0 flex-col gap-2">
                    <h3 className="flex items-center gap-1.5 text-ui font-medium">
                      <Icon className={cn("size-4", all.length ? group.tone : "text-ink-3")} />
                      {group.label}
                      <span className="ml-auto rounded-full bg-wash px-1.5 text-meta text-ink-3 tabular-nums">{all.length}</span>
                    </h3>
                    {top.length === 0 ? (
                      <p className="rounded-sm bg-wash-faint px-3 py-2.5 text-caption text-muted-foreground">Nothing here</p>
                    ) : (
                      <ul className="flex flex-col gap-1">
                        {top.map((item) => (
                          <li key={item.id} className="flex items-center gap-2 rounded-sm bg-wash-faint py-2 pr-2 pl-3">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-ui font-medium" title={item.title}>{item.title}</p>
                              {item.meta && <p className="truncate text-caption text-muted-foreground">{item.meta}</p>}
                            </div>
                            <Button
                              variant={group.id === "needs" ? "default" : "secondary"}
                              size="xs"
                              className={cn(group.id !== "needs" && "bg-wash-firm hover:bg-wash-on")}
                              aria-label={`${group.action} ${item.title}`}
                              onClick={() => onAction?.(item)}
                            >
                              {group.action}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {all.length > top.length && <p className="pl-3 text-caption text-muted-foreground">and {all.length - top.length} more</p>}
                  </section>
                )
              })}
            </div>
          </section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { AwaySummary }
export type { AwayGroup, AwayItem, AwaySummaryProps }
