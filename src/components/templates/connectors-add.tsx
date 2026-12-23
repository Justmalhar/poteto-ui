"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { parseServerUrl } from "@/components/ai/mcp-servers"

type AddConnectorProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  container: React.RefObject<HTMLElement | null>
  onAdd: (server: { name: string; url: string }) => void
}

function AddConnector({ open, onOpenChange, container, onAdd }: AddConnectorProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent container={container}>
        <DialogHeader>
          <DialogTitle>Add an app by its address</DialogTitle>
          <DialogDescription>For a tool server your team runs or trusts. You choose what it may do before anything is shared.</DialogDescription>
        </DialogHeader>
        <AddForm onCancel={() => onOpenChange(false)} onAdd={onAdd} />
      </DialogContent>
    </Dialog>
  )
}

function AddForm({ onCancel, onAdd }: { onCancel: () => void; onAdd: AddConnectorProps["onAdd"] }) {
  const id = React.useId()
  const [url, setUrl] = React.useState("")
  const [name, setName] = React.useState("")
  const [error, setError] = React.useState("")
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const parsed = parseServerUrl(url)
        if (!parsed) {
          event.currentTarget.querySelector("input")?.focus()
          return setError("Use a full address that starts with https://")
        }
        onAdd({ name: name.trim() || parsed.hostname, url: parsed.href })
      }}
    >
      <Field data-invalid={error ? true : undefined}>
        <FieldLabel htmlFor={`${id}-url`}>Address</FieldLabel>
        <Input
          autoFocus
          id={`${id}-url`}
          type="url"
          inputMode="url"
          autoComplete="off"
          spellCheck={false}
          placeholder="https://tools.example.com"
          value={url}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-help`}
          onChange={(event) => {
            setUrl(event.target.value)
            setError("")
          }}
        />
        <div id={`${id}-help`}>{error ? <FieldError>{error}</FieldError> : <FieldDescription>The server runs what it is asked to run, so add only ones you trust.</FieldDescription>}</div>
      </Field>
      <Field>
        <FieldLabel htmlFor={`${id}-name`}>Name</FieldLabel>
        <Input id={`${id}-name`} autoComplete="off" placeholder="Optional" value={name} onChange={(event) => setName(event.target.value)} />
      </Field>
      <DialogFooter>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Look it up</Button>
      </DialogFooter>
    </form>
  )
}

export { AddConnector }
