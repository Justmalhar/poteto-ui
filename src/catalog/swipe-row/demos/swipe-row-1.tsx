"use client"

import * as React from "react"
import { ArchiveIcon, ClockIcon, MailIcon, MailOpenIcon } from "lucide-react"
import { SwipeRow, SwipeRowGroup } from "@/components/ui/swipe-row"
import { cn } from "@/lib/utils"

const CHATS = [
  { id: "1", from: "Ines Duarte", text: "Can the agent resend the May invoice?", time: "09:42", unread: true },
  { id: "2", from: "Harbor Lane", text: "Renewal terms look fine, one question on seats", time: "09:15", unread: true },
  { id: "3", from: "Tomas Reyes", text: "The export finished, thank you", time: "Mon", unread: false },
  { id: "4", from: "Wei Zhang", text: "Which plan includes voice?", time: "Mon", unread: false },
]

export default function SwipeRowInbox() {
  const [chats, setChats] = React.useState(CHATS)
  const [done, setDone] = React.useState<Record<string, string>>({})
  const finish = (id: string, label: string) => setDone((all) => ({ ...all, [id]: label }))
  return (
    <div className="w-full max-w-[400px] overflow-hidden rounded-lg bg-card shadow-ring">
      <p className="px-4 pt-3.5 pb-2 text-title font-medium">Needs a reply</p>
      <SwipeRowGroup>
        <ul>
          {chats.map((chat) => (
            <li key={chat.id} className="border-t">
              <SwipeRow
                label={`the chat with ${chat.from}`}
                defaultOpen={chat.id === "2" ? "end" : undefined}
                className="min-h-16"
                done={done[chat.id] ? { label: done[chat.id], onUndo: () => finish(chat.id, "") } : null}
                actions={[
                  { id: "archive", label: "Archive", icon: <ArchiveIcon aria-hidden />, onSelect: () => finish(chat.id, "Archived") },
                  { id: "later", label: "Later", icon: <ClockIcon aria-hidden />, onSelect: () => finish(chat.id, "Back tomorrow at 9:00") },
                  {
                    id: "read",
                    label: chat.unread ? "Read" : "Unread",
                    icon: chat.unread ? <MailOpenIcon aria-hidden /> : <MailIcon aria-hidden />,
                    side: "start",
                    onSelect: () => setChats((all) => all.map((entry) => (entry.id === chat.id ? { ...entry, unread: !entry.unread } : entry))),
                  },
                ]}
              >
                <div className="flex min-h-16 min-w-0 items-center gap-3 py-2.5 ps-4 pe-1">
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-ui font-medium", !chat.unread && "text-ink-64")}>{chat.from}</span>
                    <span className="block truncate text-ui font-normal text-muted-foreground">{chat.text}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1.5">
                    <span className="text-caption text-muted-foreground tabular-nums">{chat.time}</span>
                    <span className={cn("size-2 rounded-full", chat.unread && "bg-pick")}>{chat.unread && <span className="sr-only">Unread</span>}</span>
                  </span>
                </div>
              </SwipeRow>
            </li>
          ))}
        </ul>
      </SwipeRowGroup>
    </div>
  )
}
