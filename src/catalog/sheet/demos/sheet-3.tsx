"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

export default function SheetStates() {
  const [open, setOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [prompt, setPrompt] = React.useState("You are a concise research assistant. Cite sources for every claim.")

  function save() {
    setSaving(true)
    window.setTimeout(() => {
      setSaving(false)
      setOpen(false)
    }, 1200)
  }

  return (
    <Sheet open={open} onOpenChange={(next) => !saving && setOpen(next)}>
      <SheetTrigger render={<Button />}>Edit instructions</SheetTrigger>
      <SheetContent showCloseButton={false}>
        <SheetHeader className="pr-6">
          <SheetTitle>Custom instructions</SheetTitle>
          <SheetDescription>Applied to every new chat in this project.</SheetDescription>
        </SheetHeader>
        <div className="flex flex-1 flex-col gap-1.5 px-6">
          <Textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            disabled={saving}
            aria-label="Instructions"
            className="min-h-40"
          />
          <p className="text-caption text-muted-foreground tabular-nums">{prompt.length} / 1500</p>
        </div>
        <SheetFooter className="flex-row justify-end">
          <SheetClose render={<Button variant="secondary" disabled={saving} />}>Cancel</SheetClose>
          <Button onClick={save} loading={saving} disabled={!prompt.trim()}>
            Save
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
