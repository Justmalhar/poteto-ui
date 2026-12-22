"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BellOffIcon, CheckCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NOTIFICATIONS, SETTINGS, TYPES, type AppNotification, type NotificationSettings, type NotificationType } from "@/components/templates/notifications-center-data"
import { NotificationRow, NotificationSettingsPanel } from "@/components/templates/notifications-center-parts"

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const GROUPS = ["Today", "Earlier"] as const

type NotificationsCenterProps = React.ComponentProps<"div"> & {
  notifications?: AppNotification[]
  defaultSettings?: NotificationSettings
  defaultTab?: "inbox" | "settings"
}

function NotificationsCenter({ notifications = NOTIFICATIONS, defaultSettings = SETTINGS, defaultTab = "inbox", className, ...props }: NotificationsCenterProps) {
  const reduce = useReducedMotion()
  const [items, setItems] = React.useState(notifications)
  const [tab, setTab] = React.useState(defaultTab)
  const [filter, setFilter] = React.useState<NotificationType | "all">("all")
  const [unreadOnly, setUnreadOnly] = React.useState(false)
  const [settings, setSettings] = React.useState(defaultSettings)

  const unread = items.filter((n) => !n.read).length
  const shown = items.filter((n) => (filter === "all" || n.type === filter) && (!unreadOnly || !n.read))
  const patch = (id: string, next: Partial<AppNotification>) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, ...next } : n)))
  const countOf = (type: NotificationType) => items.filter((n) => n.type === type && !n.read).length

  return (
    <div data-slot="notifications-center" className={cn("@container relative flex h-full min-h-0 w-full flex-col bg-background", className)} {...props}>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-3 pt-5 pb-10 @md:px-6 @md:pt-8">
          <header className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex min-w-0 items-center gap-2">
              <h1 className="font-display text-heading font-semibold tracking-tight text-foreground @lg:text-figure">Notifications</h1>
            </div>
            <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
              <TabsList>
                <TabsTrigger value="inbox">
                  Inbox
                  <span aria-live="polite" className="text-caption empty:sr-only text-muted-foreground tabular-nums">
                    {unread > 0 && <>{unread}<span className="sr-only"> unread</span></>}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
            </Tabs>
          </header>

          {tab === "settings" ? (
            <div className="px-1 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
              <NotificationSettingsPanel value={settings} onChange={setSettings} />
            </div>
          ) : (
            <div className="flex flex-col gap-4 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
              <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
                <ToggleGroup
                  value={[filter]}
                  onValueChange={(v: string[]) => v[0] && setFilter(v[0] as typeof filter)}
                  aria-label="Filter by type"
                  size="sm"
                  className="no-scrollbar max-w-full justify-start overflow-x-auto mask-r-from-85% @xl:mask-none"
                >
                  <ToggleGroupItem value="all">All</ToggleGroupItem>
                  {TYPES.map((t) => (
                    <ToggleGroupItem key={t.id} value={t.id}>
                      {t.short}
                      {countOf(t.id) > 0 && <span className="text-caption text-muted-foreground tabular-nums">{countOf(t.id)}</span>}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <div className="flex items-center justify-between gap-4 px-1 @xl:justify-end">
                  <Label className="flex items-center gap-2 text-ui text-foreground">
                    <Switch size="sm" checked={unreadOnly} onCheckedChange={setUnreadOnly} />
                    Unread only
                  </Label>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={unread === 0}
                    onClick={() => setItems((prev) => prev.map((n) => ({ ...n, read: true })))}
                    className="text-ink-64 hover:text-foreground"
                  >
                    <CheckCheckIcon aria-hidden data-icon="inline-start" />
                    Mark all read
                  </Button>
                </div>
              </div>

              {shown.length === 0 ? (
                <Empty className="min-h-80 bg-wash-faint">
                  <EmptyHeader>
                    <EmptyMedia variant="icon" className="bg-card">
                      <BellOffIcon />
                    </EmptyMedia>
                    <EmptyTitle>{items.length === 0 ? "No notifications yet" : "You are all caught up"}</EmptyTitle>
                    <EmptyDescription>
                      {items.length === 0
                        ? "Finished runs, approvals, mentions and billing alerts show up here."
                        : unreadOnly
                          ? "Nothing unread here. Turn off Unread only to see older ones."
                          : "Nothing of this type right now."}
                    </EmptyDescription>
                  </EmptyHeader>
                  {items.length > 0 && (unreadOnly || filter !== "all") && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setUnreadOnly(false)
                        setFilter("all")
                      }}
                    >
                      Show everything
                    </Button>
                  )}
                </Empty>
              ) : (
                GROUPS.map((group) => {
                  const rows = shown.filter((n) => n.group === group)
                  if (!rows.length) return null
                  return (
                    <section key={group} aria-label={group} className="flex flex-col gap-1">
                      <h2 className="px-3 text-ui font-medium text-muted-foreground">{group}</h2>
                      <ul className="flex flex-col">
                        <AnimatePresence initial={false}>
                          {rows.map((n) => (
                            <motion.li
                              key={n.id}
                              layout={!reduce}
                              initial={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={reduce ? { opacity: 0, transition: { duration: 0.16 } } : { opacity: 0, scale: 0.98, transition: { duration: 0.22, ease: [0.55, 0, 0.75, 0.4] } }}
                              transition={reduce ? { duration: 0.16 } : snappy}
                            >
                              <NotificationRow
                                item={n}
                                onOpen={() => patch(n.id, { read: true })}
                                onToggleRead={() => patch(n.id, { read: !n.read })}
                                onDismiss={() => setItems((prev) => prev.filter((x) => x.id !== n.id))}
                                onApprove={(ok) => patch(n.id, { pending: false, read: true, outcome: ok ? "ok" : "failed" })}
                              />
                            </motion.li>
                          ))}
                        </AnimatePresence>
                      </ul>
                    </section>
                  )
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export { NotificationsCenter }
export type { NotificationsCenterProps }
