"use client"

import * as React from "react"
import { CalendarClockIcon, PartyPopperIcon, TriangleAlertIcon } from "lucide-react"
import { BannerQueue, type BannerItem } from "@/components/ui/banner"
import { Button } from "@/components/ui/button"

const ITEMS: BannerItem[] = [
  { id: "memory", icon: <PartyPopperIcon />, title: "Memory is here.", children: "Halden now remembers what your team tells it.", action: <Button size="xs" variant="secondary">See how</Button> },
  { id: "trial", variant: "warn", icon: <CalendarClockIcon />, title: "Your trial ends on Friday.", children: "Add a card to keep all 14 agents running.", action: <Button size="xs">Add a card</Button> },
  { id: "images", variant: "destructive", icon: <TriangleAlertIcon />, title: "Image generation is down.", children: "Chats and files still work.", action: <Button size="xs" variant="secondary">Status page</Button> },
]

export default function BannerQueued() {
  // A real app reads the dismissed ids on the server, from a cookie or the account.
  const [dismissed, setDismissed] = React.useState<string[]>([])
  return (
    <div className="flex h-[360px] w-full max-w-[760px] flex-col overflow-hidden rounded-xl bg-card shadow-ring">
      <BannerQueue items={ITEMS.filter((item) => !dismissed.includes(item.id))} onDismiss={(id) => setDismissed((all) => [...all, id])} />
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <p className="text-label font-medium">Halden workspace</p>
        {dismissed.length > 0 && <Button size="sm" variant="secondary" onClick={() => setDismissed([])}>Show them again</Button>}
      </div>
      <div className="flex flex-1 flex-col justify-end gap-4 p-4">
        <p className="ms-auto max-w-[80%] rounded-lg bg-wash px-4 py-2.5 text-prose">How many orders came in overnight?</p>
        <p className="text-prose text-pretty">Six, for $293. The largest is Jonas Beck with six tins of Field notes. All six are paid and ready to pack.</p>
      </div>
    </div>
  )
}
