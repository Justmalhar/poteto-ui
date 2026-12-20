"use client"

import * as React from "react"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { AgentInbox, type InboxItem } from "@/components/dashboard/agent-inbox"
import { INBOX_ITEMS } from "@/components/dashboard/agent-inbox-data"

export default function AgentInboxLive() {
  const [items, setItems] = React.useState<InboxItem[]>(INBOX_ITEMS)
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])
  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const finishLater = (id: string) =>
    timers.current.push(
      setTimeout(() => {
        setItems((all) => all.map((i) => (i.id === id && i.status === "running" ? { ...i, status: "review", time: "now", summary: "Finished on retry. Check the result before it ships." } : i)))
      }, 2400)
    )

  return (
    <DashboardPanel title="Live inbox" description="Retried tasks run, then come back for review" className="w-full max-w-[640px]">
      <AgentInbox
        items={items}
        onItemsChange={setItems}
        onAction={(item, action) => action === "retry" && finishLater(item.id)}
        defaultFilter="failed"
      />
    </DashboardPanel>
  )
}
