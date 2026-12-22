"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, KeyRoundIcon, PlusIcon, TriangleAlertIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { useDashboardRoot } from "@/components/dashboard/dashboard-shell"
import { API_KEYS, type ApiKey } from "@/components/dashboard/usage-dashboard-data"

function newSecret() {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return `sk-pt-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`
}

function CreateKeyDialog({ open, onOpenChange, onCreate }: { open: boolean; onOpenChange: (open: boolean) => void; onCreate: (key: ApiKey) => void }) {
  const root = useDashboardRoot()
  const [name, setName] = React.useState("")
  const [secret, setSecret] = React.useState<string | null>(null)
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 1600)
    return () => clearTimeout(timer)
  }, [copied])

  const create = (e: React.FormEvent) => {
    e.preventDefault()
    const value = newSecret()
    setSecret(value)
    onCreate({
      id: value,
      name: name.trim() || "untitled-key",
      masked: `sk-pt-****${value.slice(-4)}`,
      created: "Just now",
      lastUsed: "Never",
      owner: "You",
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) {
          setName("")
          setSecret(null)
          setCopied(false)
        }
      }}
    >
      <DialogContent container={root}>
        {secret ? (
          <>
            <DialogHeader>
              <DialogTitle>Save your key</DialogTitle>
              <DialogDescription>This is the only time the full key is shown. Store it somewhere safe.</DialogDescription>
            </DialogHeader>
            <div className="flex min-w-0 items-center gap-2 rounded-sm bg-wash p-1 pl-3">
              <code className="min-w-0 flex-1 truncate font-mono text-caption">{secret}</code>
              <Button
                size="sm"
                variant={copied ? "secondary" : "default"}
                onClick={() =>
                  navigator.clipboard
                    .writeText(secret)
                    .then(() => setCopied(true))
                    .catch(() => {})
                }
              >
                {copied ? <CheckIcon data-icon="inline-start" aria-hidden /> : <CopyIcon data-icon="inline-start" aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <p className="flex items-start gap-2 text-caption text-muted-foreground">
              <TriangleAlertIcon aria-hidden className="mt-px size-3.5 shrink-0 text-warn" />
              Closing this dialog hides the key for good. Create a new one if it is lost.
            </p>
            <DialogFooter>
              <DialogClose render={<Button />}>Done</DialogClose>
            </DialogFooter>
          </>
        ) : (
          <form onSubmit={create} className="contents">
            <DialogHeader>
              <DialogTitle>Create API key</DialogTitle>
              <DialogDescription>Keys inherit this project&apos;s rate limits and spend cap.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <Label htmlFor="usage-key-name">Name</Label>
              <Input id="usage-key-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="production-backend" />
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="secondary" type="button" />}>Cancel</DialogClose>
              <Button type="submit">Create key</Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}

function ApiKeysPanel({ query }: { query: string }) {
  const [keys, setKeys] = React.useState(API_KEYS)
  const [open, setOpen] = React.useState(false)
  const q = query.trim().toLowerCase()
  const shown = q ? keys.filter((k) => k.name.toLowerCase().includes(q) || k.owner.toLowerCase().includes(q)) : keys

  return (
    <DashboardPanel
      title="API keys"
      description={`${keys.length} active keys`}
      action={
        <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
          <PlusIcon data-icon="inline-start" aria-hidden />
          Create key
        </Button>
      }
    >
      <div className="-mx-3">
        <Table className="min-w-[560px]">
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Key</TableHead>
              <TableHead>Owner</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Last used</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((k) => (
              <TableRow key={k.id}>
                <TableCell>
                  <span className="flex items-center gap-2 font-medium">
                    <KeyRoundIcon aria-hidden className="size-3.5 text-ink-3" />
                    {k.name}
                  </span>
                </TableCell>
                <TableCell className="font-mono text-caption text-muted-foreground">{k.masked}</TableCell>
                <TableCell className="text-muted-foreground">{k.owner}</TableCell>
                <TableCell className="text-muted-foreground">{k.created}</TableCell>
                <TableCell className="text-right text-muted-foreground">{k.lastUsed}</TableCell>
              </TableRow>
            ))}
            {shown.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-6 text-center text-muted-foreground">
                  No keys match &ldquo;{query}&rdquo;
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <CreateKeyDialog open={open} onOpenChange={setOpen} onCreate={(key) => setKeys((all) => [key, ...all])} />
    </DashboardPanel>
  )
}

export { ApiKeysPanel }
