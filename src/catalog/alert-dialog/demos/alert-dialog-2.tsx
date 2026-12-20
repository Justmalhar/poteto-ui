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
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { BrainIcon, Share2Icon } from "lucide-react"

export default function AlertDialogSizes() {
  const [open, setOpen] = React.useState<"memory" | "share" | null>(null)
  const bind = (name: "memory" | "share") => ({
    open: open === name,
    onOpenChange: (next: boolean) => setOpen(next ? name : null),
  })

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <AlertDialog {...bind("memory")}>
        <AlertDialogTrigger render={<Button variant="outline" />}>
          <BrainIcon data-icon="inline-start" />
          Turn off memory
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <BrainIcon />
            </AlertDialogMedia>
            <AlertDialogTitle>Turn off memory?</AlertDialogTitle>
            <AlertDialogDescription>The assistant stops learning from new chats. What it already saved stays until you clear it.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep on</AlertDialogCancel>
            <AlertDialogAction onClick={() => setOpen(null)}>Turn off</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog {...bind("share")}>
        <AlertDialogTrigger render={<Button variant="outline" />}>
          <Share2Icon data-icon="inline-start" />
          Share link
        </AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Share2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>Make this chat public?</AlertDialogTitle>
            <AlertDialogDescription>Anyone with the link can read it.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => setOpen(null)}>Share</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
