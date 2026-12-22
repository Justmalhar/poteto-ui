"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BotIcon, FileTextIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type ActivityActor = { name: string; kind: "agent" | "person"; initials?: string }

type ActivityAttachment =
  | { type: "diff"; added: number; removed: number }
  | { type: "file"; name: string }
  | { type: "status"; label: string; tone: "ok" | "warn" | "destructive" | "secondary" }

type ActivityEvent = {
  id: string
  /** Group heading, written as a fixed string such as "Today". */
  day: string
  actor: ActivityActor
  verb: string
  object: { label: string; href?: string }
  /** Relative time, written as a fixed string such as "4m ago". */
  time: string
  attachment?: ActivityAttachment
}

type ActivityFilter = "all" | "agents" | "people"

const FILTERS: { value: ActivityFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "agents", label: "Agents" },
  { value: "people", label: "People" },
]

const num = new Intl.NumberFormat("en-US")
const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

function ActorAvatar({ actor }: { actor: ActivityActor }) {
  return (
    <Avatar aria-hidden>
      <AvatarFallback className={cn(actor.kind === "agent" && "bg-primary text-primary-foreground")}>
        {actor.kind === "agent" ? <BotIcon className="size-4" /> : actor.initials}
      </AvatarFallback>
    </Avatar>
  )
}

function Attachment({ attachment }: { attachment: ActivityAttachment }) {
  if (attachment.type === "status") return <Badge variant={attachment.tone}>{attachment.label}</Badge>
  if (attachment.type === "file")
    return (
      <span className="inline-flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-wash px-2.5 text-caption">
        <FileTextIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
        <span className="truncate font-mono">{attachment.name}</span>
      </span>
    )
  return (
    <span className="inline-flex h-6 items-center gap-2 rounded-full bg-wash px-2.5 font-mono text-caption tabular-nums">
      <span className="text-ok">+{num.format(attachment.added)}</span>
      <span className="text-destructive">-{num.format(attachment.removed)}</span>
      <span className="sr-only">lines added and removed</span>
    </span>
  )
}

function EventRow({ event, last }: { event: ActivityEvent; last: boolean }) {
  const { actor, object } = event
  return (
    <div className={cn("relative flex gap-3", !last && "pb-4")}>
      {!last && <span aria-hidden className="absolute top-9 bottom-1 left-4 w-px -translate-x-1/2 bg-rule" />}
      <ActorAvatar actor={actor} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-1.5">
        <div className="flex flex-col gap-0.5 @md:flex-row @md:items-baseline @md:justify-between @md:gap-3">
          <p className="min-w-0 text-ui text-muted-foreground">
            <span className="font-medium text-foreground">{actor.name}</span> {event.verb}{" "}
            {object.href ? (
              <a href={object.href} className="rounded-dot font-medium text-foreground underline-offset-2 outline-none hover:underline focus-visible:shadow-focus">
                {object.label}
              </a>
            ) : (
              <span className="font-medium text-foreground">{object.label}</span>
            )}
          </p>
          <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{event.time}</span>
        </div>
        {event.attachment && (
          <div className="flex min-w-0">
            <Attachment attachment={event.attachment} />
          </div>
        )}
      </div>
    </div>
  )
}

type ActivityFeedProps = Omit<DashboardPanelProps, "title"> & {
  events: ActivityEvent[]
  title?: React.ReactNode
  /** Events shown at first and added by each Show more. */
  pageSize?: number
  defaultFilter?: ActivityFilter
}

function ActivityFeed({ events, title = "Activity", pageSize = 6, defaultFilter = "all", action, ...props }: ActivityFeedProps) {
  const [filter, setFilter] = React.useState<ActivityFilter>(defaultFilter)
  const [extra, setExtra] = React.useState(0)
  const reduce = useReducedMotion()

  const matching = events.filter((e) => filter === "all" || (filter === "agents") === (e.actor.kind === "agent"))
  const shown = matching.slice(0, pageSize + extra)
  const remaining = matching.length - shown.length
  const groups: { day: string; items: ActivityEvent[] }[] = []
  for (const e of shown) {
    const group = groups.at(-1)
    if (group?.day === e.day) group.items.push(e)
    else groups.push({ day: e.day, items: [e] })
  }

  return (
    <Tabs
      value={filter}
      onValueChange={(v) => {
        setFilter(v as ActivityFilter)
        setExtra(0)
      }}
      className="contents"
    >
      <DashboardPanel
        title={title}
        action={
          <>
            {action}
            <TabsList aria-label="Filter activity" className="h-8!">
              {FILTERS.map((f) => (
                <TabsTrigger key={f.value} value={f.value} className="px-2.5">
                  {f.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </>
        }
        {...props}
      >
        {FILTERS.map((f) => (
          <TabsContent key={f.value} value={f.value} className="flex flex-col gap-4">
            {groups.length === 0 && <p className="py-6 text-center text-ui text-muted-foreground">Nothing here yet</p>}
            {groups.map((group) => (
              <section key={group.day} aria-label={group.day} className="flex flex-col gap-2">
                <h3 className="text-caption text-muted-foreground">{group.day}</h3>
                <ol className="flex flex-col">
                  <AnimatePresence initial={false}>
                    {group.items.map((e, i) => (
                      <motion.li
                        key={e.id}
                        layout={reduce ? false : "position"}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: reduce ? "auto" : 0, transition: { duration: 0.16 } }}
                        transition={reduce ? { duration: 0.16 } : SNAPPY}
                        className="overflow-clip [overflow-clip-margin:4px]"
                      >
                        <EventRow event={e} last={i === group.items.length - 1} />
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ol>
              </section>
            ))}
            {remaining > 0 && (
              <Button variant="secondary" size="sm" className="self-center" onClick={() => setExtra((n) => n + pageSize)}>
                Show more
                <span className="text-muted-foreground tabular-nums">{remaining}</span>
              </Button>
            )}
          </TabsContent>
        ))}
      </DashboardPanel>
    </Tabs>
  )
}

export { ActivityFeed }
export type { ActivityActor, ActivityAttachment, ActivityEvent, ActivityFeedProps, ActivityFilter }
