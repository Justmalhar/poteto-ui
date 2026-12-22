"use client"

import * as React from "react"
import { CalendarClockIcon, EyeIcon } from "lucide-react"
import { Banner, BannerQueue, type BannerItem } from "@/components/ui/banner"
import { Button } from "@/components/ui/button"

const ITEMS: BannerItem[] = [
  { id: "read", variant: "warn", icon: <EyeIcon />, title: "Read only until the import ends.", children: "About 12 minutes left.", dismissible: false },
  { id: "model", icon: <CalendarClockIcon />, title: "Aurora 1 retires on 31 January.", children: "Your 3 agents move to Aurora 2.", action: <Button size="xs" variant="secondary">Review agents</Button> },
]

export default function BannerPanel() {
  const [dismissed, setDismissed] = React.useState<string[]>([])
  const [open, setOpen] = React.useState(true)
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-4">
      <div className="overflow-hidden rounded-xl bg-card shadow-ring">
        <BannerQueue items={ITEMS.filter((item) => !dismissed.includes(item.id))} onDismiss={(id) => setDismissed((all) => [...all, id])} />
        <p className="p-4 text-label text-muted-foreground">1,204 of 3,800 contacts imported</p>
      </div>
      <div className="overflow-hidden rounded-xl bg-card shadow-ring">
        <Banner open={open} onDismiss={() => setOpen(false)} title="New:" action={<Button size="xs" variant="secondary">Try it</Button>}>ask about a chart by selecting it.</Banner>
        <div className="flex min-h-14 items-center justify-between gap-2 px-4">
          <p className="text-label text-muted-foreground">Quarterly report</p>
          {!open && <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>Show again</Button>}
        </div>
      </div>
    </div>
  )
}
