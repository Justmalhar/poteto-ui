"use client"

import * as React from "react"
import { ArrowUpRightIcon, StarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Message } from "@/components/ai/message"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import type { ComplaintTheme, FeedbackEntry } from "@/components/dashboard/feedback-analytics-data"

type FeedFilter = "all" | "low" | "high"
const FILTERS: { value: FeedFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "low", label: "Low" },
  { value: "high", label: "High" },
]

function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} of 5 stars`} className={cn("flex items-center gap-px", className)}>
      {Array.from({ length: 5 }, (_, i) => (
        <StarIcon key={i} aria-hidden className={cn("size-3", i < rating ? "fill-current text-warn" : "text-rule")} />
      ))}
    </span>
  )
}

function ConversationSheet({ entry, onOpenChange }: { entry: FeedbackEntry | null; onOpenChange: (open: boolean) => void }) {
  const root = useDashboardRoot()
  // Keep the last conversation on screen while the sheet slides out.
  const [shown, setShown] = React.useState(entry)
  if (entry && entry !== shown) setShown(entry)
  const e = entry ?? shown

  return (
    <Sheet open={entry !== null} onOpenChange={onOpenChange}>
      <SheetContent container={root} side="right" className="gap-0 p-0 data-[side=right]:w-[calc(100%-1rem)] data-[side=right]:@sm/shell:max-w-md">
        {e && (
          <>
            <SheetHeader className="gap-1.5 p-5 pb-4 shadow-[inset_0_-1px_0_var(--border)]">
              <SheetTitle className="pr-8">{e.conversation.title}</SheetTitle>
              <SheetDescription>
                Rated {e.rating} of 5 by {e.user.name} in {e.surface}, {e.time}
              </SheetDescription>
            </SheetHeader>
            <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
              {e.conversation.turns.map((t, i) => (
                <div key={i} className="flex flex-col gap-2">
                  <Message role={t.role} animate={false} className="[&_[data-slot=message-prose]]:text-ui">
                    {t.text}
                  </Message>
                  {i === e.conversation.rated && (
                    <div aria-label="Feedback on this answer" className="flex flex-col gap-1.5 rounded-md bg-[color-mix(in_srgb,var(--pt-warn)_12%,var(--card))] px-3 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-caption font-medium">{e.user.name} rated this answer</span>
                        <Stars rating={e.rating} />
                      </div>
                      <p className="text-ui">{e.comment}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <p className="shrink-0 px-5 py-3 font-mono text-caption text-muted-foreground shadow-[inset_0_1px_0_var(--border)]">{e.conversation.id}</p>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

type FeedbackAnalyticsFeedProps = { entries: FeedbackEntry[]; themes: ComplaintTheme[]; defaultOpenId?: string | null }

/** Recent ratings with their comment and a jump into the conversation they were left on. */
function FeedbackAnalyticsFeed({ entries, themes, defaultOpenId = null }: FeedbackAnalyticsFeedProps) {
  const [filter, setFilter] = React.useState<FeedFilter>("all")
  const [openId, setOpenId] = React.useState<string | null>(defaultOpenId)
  const shown = entries.filter((e) => filter === "all" || (filter === "low" ? e.rating <= 2 : e.rating >= 4))
  const themeLabel = (id?: string) => themes.find((t) => t.id === id)?.label

  return (
    <DashboardPanel
      title="Recent feedback"
      description="Newest first"
      action={
        <ToggleGroup aria-label="Filter feedback" size="sm" value={[filter]} onValueChange={(v) => v[0] && setFilter(v[0] as FeedFilter)}>
          {FILTERS.map((f) => (
            <ToggleGroupItem key={f.value} value={f.value}>
              {f.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      }
    >
      <ol aria-label="Recent feedback" className="-mx-1 flex flex-col">
        {shown.map((e) => (
          <li key={e.id} className="flex gap-3 rounded-md px-1 py-2.5 not-first:shadow-[inset_0_1px_0_var(--border)]">
            <Avatar aria-hidden size="sm" className="mt-0.5">
              <AvatarFallback>{e.user.initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="truncate text-ui font-medium">{e.user.name}</span>
                <Stars rating={e.rating} />
                <span className="ml-auto shrink-0 text-caption text-muted-foreground tabular-nums">{e.time}</span>
              </div>
              <p className="line-clamp-2 text-ui text-muted-foreground">{e.comment}</p>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="outline">{e.surface}</Badge>
                {themeLabel(e.theme) && <Badge variant="secondary">{themeLabel(e.theme)}</Badge>}
                <Button
                  variant="ghost"
                  size="xs"
                  className="ml-auto text-muted-foreground hover:text-foreground"
                  onClick={() => setOpenId(e.id)}
                  aria-label={`Open the conversation ${e.user.name} rated`}
                >
                  Open conversation
                  <ArrowUpRightIcon aria-hidden data-icon="inline-end" />
                </Button>
              </div>
            </div>
          </li>
        ))}
        {shown.length === 0 && <li className="py-8 text-center text-ui text-muted-foreground">No feedback in this range</li>}
      </ol>
      <ConversationSheet entry={entries.find((e) => e.id === openId) ?? null} onOpenChange={(open) => !open && setOpenId(null)} />
    </DashboardPanel>
  )
}

export { FeedbackAnalyticsFeed }
