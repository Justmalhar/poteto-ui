"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

export default function DialogStates() {
  const [open, setOpen] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  const [key, setKey] = React.useState("")
  const invalid = key.length > 0 && !key.startsWith("sk-")

  function save() {
    setSaving(true)
    window.setTimeout(() => {
      setSaving(false)
      setOpen(false)
      setKey("")
    }, 1200)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && setOpen(next)}>
      <DialogTrigger render={<Button />}>Add API key</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Connect your own key</DialogTitle>
          <DialogDescription>Requests from this workspace will bill your provider account.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <Input
            value={key}
            onChange={(event) => setKey(event.target.value)}
            placeholder="sk-..."
            aria-label="API key"
            aria-invalid={invalid || undefined}
            disabled={saving}
          />
          <p className="text-caption text-muted-foreground" aria-live="polite">
            {invalid ? "Keys start with sk-." : "Stored encrypted. Never shown again."}
          </p>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" disabled={saving} />}>Cancel</DialogClose>
          <Button onClick={save} loading={saving} disabled={!key || invalid}>
            Save key
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
