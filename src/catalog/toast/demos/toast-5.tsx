"use client"

import * as React from "react"
import { Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Toaster, createToastManager, createUndoToast } from "@/components/ui/toast"

const CHATS = ["Trip plan for Kyoto", "Q3 board notes", "Refund wording", "Bike service quote", "Birthday menu"]

const toasts = createToastManager()
const undoToast = createUndoToast(toasts)

export default function ToastMergedUndo() {
  const [gone, setGone] = React.useState<string[]>([])

  const remove = (chat: string) => {
    setGone((all) => [...all, chat])
    undoToast({
      group: "delete-chat",
      title: (count) => (count === 1 ? "Chat deleted" : `${count} chats deleted`),
      onUndo: () => setGone((all) => all.filter((other) => other !== chat)),
    })
  }

  return (
    <Toaster toastManager={toasts}>
      <ul className="flex min-h-[212px] w-full max-w-sm flex-col rounded-lg bg-card p-2">
        {CHATS.filter((chat) => !gone.includes(chat)).map((chat) => (
          <li key={chat} className="flex h-10 items-center justify-between gap-2 rounded-sm pr-1 pl-3 text-ui font-medium">
            <span className="min-w-0 truncate">{chat}</span>
            <Button variant="ghost" size="icon-sm" className="text-ink-3 hover:text-foreground" aria-label={`Delete ${chat}`} onClick={() => remove(chat)}>
              <Trash2Icon />
            </Button>
          </li>
        ))}
        {gone.length === CHATS.length && <li className="m-auto text-ui text-muted-foreground">No chats left</li>}
      </ul>
    </Toaster>
  )
}
