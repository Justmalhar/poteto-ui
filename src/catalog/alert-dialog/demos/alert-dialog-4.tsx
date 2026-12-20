"use client"

import * as React from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { MessageSquareIcon, Trash2Icon } from "lucide-react"

const initial = ["Draft launch email", "Fix flaky checkout test", "Compare vector databases"]

export default function AlertDialogDeleteConversation() {
  const [chats, setChats] = React.useState(initial)
  const [pending, setPending] = React.useState<string | null>(null)

  return (
    <div className="flex w-full max-w-xs flex-col gap-px rounded-lg bg-card p-1.5 shadow-ring">
      {chats.map((chat) => (
        <div key={chat} className="group flex h-9 items-center gap-2 rounded-sm pr-1 pl-2.5 hover:bg-wash">
          <MessageSquareIcon className="size-4 shrink-0 text-ink-3" aria-hidden />
          <span className="flex-1 truncate text-ui">{chat}</span>
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Delete ${chat}`}
            className="text-ink-3 hover:text-destructive pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100 pointer-fine:focus-visible:opacity-100"
            onClick={() => setPending(chat)}
          >
            <Trash2Icon />
          </Button>
        </div>
      ))}
      {chats.length === 0 && (
        <button type="button" className="h-9 rounded-sm text-ui text-muted-foreground hover:bg-wash" onClick={() => setChats(initial)}>
          Restore demo chats
        </button>
      )}
      <AlertDialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete chat?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete <span className="font-medium text-foreground">{pending}</span> and its files.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setChats((list) => list.filter((chat) => chat !== pending))
                setPending(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
