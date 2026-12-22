"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Textarea } from "@/components/ui/textarea"
import { ThumbsDownIcon } from "lucide-react"

const reasons = ["Not factual", "Too long", "Ignored instructions", "Unsafe"]

export default function DrawerFeedback() {
  const [open, setOpen] = React.useState(false)
  const [reason, setReason] = React.useState<string | null>(null)
  const [sending, setSending] = React.useState(false)

  function send() {
    setSending(true)
    window.setTimeout(() => {
      setSending(false)
      setOpen(false)
      setReason(null)
    }, 1000)
  }

  return (
    <Drawer open={open} onOpenChange={(next) => !sending && setOpen(next)}>
      <DrawerTrigger render={<Button variant="ghost" size="icon" aria-label="Bad response" />}>
        <ThumbsDownIcon />
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-md flex-col">
          <DrawerHeader>
            <DrawerTitle>What went wrong?</DrawerTitle>
            <DrawerDescription>Your feedback trains future replies.</DrawerDescription>
          </DrawerHeader>
          <div className="flex flex-col gap-3 p-5 pb-0">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Reason">
              {reasons.map((item) => (
                <Button
                  key={item}
                  size="sm"
                  variant={reason === item ? "default" : "secondary"}
                  aria-pressed={reason === item}
                  onClick={() => setReason(item)}
                  disabled={sending}
                >
                  {item}
                </Button>
              ))}
            </div>
            <Textarea placeholder="Add details (optional)" aria-label="Details" disabled={sending} />
          </div>
          <DrawerFooter>
            <Button onClick={send} disabled={!reason} loading={sending}>
              Send feedback
            </Button>
            <DrawerClose render={<Button variant="ghost" disabled={sending} />}>Cancel</DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
