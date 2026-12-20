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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export default function AlertDialogPending() {
  const [open, setOpen] = React.useState(false)
  const [clearing, setClearing] = React.useState(false)

  function clear() {
    setClearing(true)
    window.setTimeout(() => {
      setClearing(false)
      setOpen(false)
    }, 1400)
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !clearing && setOpen(next)}>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Clear all chats</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Clear 248 conversations?</AlertDialogTitle>
          <AlertDialogDescription>Every chat, file and shared link in this workspace is deleted. This cannot be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={clearing}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" loading={clearing} onClick={clear}>
            Clear everything
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
