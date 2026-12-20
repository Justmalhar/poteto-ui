"use client"

import * as React from "react"
import { ActivityFeed, type ActivityEvent } from "@/components/dashboard/activity-feed"
import { ACTIVITY_EVENTS, LIVE_POOL } from "@/components/dashboard/activity-feed-data"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function ActivityFeedLive() {
  const [live, setLive] = React.useState(false)
  const [events, setEvents] = React.useState<ActivityEvent[]>(ACTIVITY_EVENTS.slice(0, 5))

  React.useEffect(() => {
    if (!live) return
    let n = 0
    const id = setInterval(() => {
      const next = LIVE_POOL[n % LIVE_POOL.length]
      n += 1
      setEvents((prev) => [{ ...next, id: `live-${prev.length}-${n}` }, ...prev].slice(0, 12))
    }, 2200)
    return () => clearInterval(id)
  }, [live])

  return (
    <div className="w-full max-w-[560px]">
      <ActivityFeed
        events={events}
        title="Live activity"
        pageSize={5}
        action={
          <Label className="mr-1 gap-2 text-caption text-muted-foreground">
            Live
            <Switch size="sm" checked={live} onCheckedChange={setLive} />
          </Label>
        }
      />
    </div>
  )
}
