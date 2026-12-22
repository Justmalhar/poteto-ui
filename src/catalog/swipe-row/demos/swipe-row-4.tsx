"use client"

import * as React from "react"
import { ArchiveIcon } from "lucide-react"
import { SwipeRow, SwipeRowGroup } from "@/components/ui/swipe-row"

const TITLES = ["Invoice for May", "Password reset", "Seat count", "Late delivery", "Export to CSV", "Voice plan", "Refund for order", "Change of address"]
const ALL = Array.from({ length: 200 }, (_, i) => ({ id: i, title: `${TITLES[i % TITLES.length]} ${1000 + i}` }))

export default function SwipeRowMany() {
  const [archived, setArchived] = React.useState<number[]>([])
  return (
    <div className="flex w-full max-w-[360px] flex-col rounded-lg bg-card shadow-ring">
      <div className="flex items-baseline justify-between gap-3 px-4 py-3">
        <p className="text-title font-medium">Solved by the agent</p>
        <p className="text-caption text-muted-foreground tabular-nums">{ALL.length - archived.length} chats</p>
      </div>
      <SwipeRowGroup>
        <ul tabIndex={0} aria-label="Solved chats" className="h-72 overflow-y-auto overscroll-contain rounded-b-lg outline-none focus-visible:shadow-focus">
          {ALL.map((chat) => (
            <li key={chat.id} className="border-t [contain-intrinsic-size:auto_44px] [content-visibility:auto]">
              <SwipeRow
                label={chat.title}
                className="min-h-11"
                done={archived.includes(chat.id) ? { label: "Archived", onUndo: () => setArchived((ids) => ids.filter((id) => id !== chat.id)) } : null}
                actions={[{ id: "archive", label: "Archive", icon: <ArchiveIcon aria-hidden />, onSelect: () => setArchived((ids) => [...ids, chat.id]) }]}
              >
                <span className="block truncate px-4 py-3 text-ui font-medium">{chat.title}</span>
              </SwipeRow>
            </li>
          ))}
        </ul>
      </SwipeRowGroup>
    </div>
  )
}
