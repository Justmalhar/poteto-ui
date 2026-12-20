"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

const changes = [
  "Replies now stream token by token instead of in chunks.",
  "Attach up to 20 files per message, PDFs included.",
  "Web search cites every source inline.",
  "Long chats compact automatically when the context fills.",
]

export default function DialogFooterClose() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>What is new</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>New in this release</DialogTitle>
          <DialogDescription>Four changes to how your assistant works.</DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-2">
          {changes.map((change) => (
            <li key={change} className="rounded-sm bg-wash px-3 py-2.5 text-ui">
              {change}
            </li>
          ))}
        </ul>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  )
}
