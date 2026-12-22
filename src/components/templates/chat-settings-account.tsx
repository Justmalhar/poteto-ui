"use client"

import * as React from "react"
import { CheckIcon, DownloadIcon, Trash2Icon } from "lucide-react"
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
import { Switch } from "@/components/ui/switch"
import { MemoryChips, type Memory } from "@/components/ai/memory-chips"
import { CONNECTORS, TOOLS, type ConnectorState, type Settings } from "@/components/templates/chat-settings-data"
import type { SectionProps } from "@/components/templates/chat-settings-preferences"
import { SettingGroup, SettingRow } from "@/components/templates/chat-settings-row"

function Confirm({
  trigger,
  title,
  description,
  action,
  onConfirm,
  container,
}: {
  trigger: React.ReactElement
  title: string
  description: string
  action: string
  onConfirm: () => void
  container?: SectionProps["container"]
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent container={container}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              onConfirm()
              setOpen(false)
            }}
          >
            {action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function MemorySection({ draft, patch, container, memories, onForget, onClear }: SectionProps & { memories: Memory[]; onForget: (id: string) => void; onClear: () => void }) {
  return (
    <SettingGroup>
      <SettingRow inline label="Reference saved memories" htmlFor="settings-memory" description="Lets Poteto use what it remembers when it answers.">
        <Switch id="settings-memory" checked={draft.useMemory} onCheckedChange={(useMemory) => patch({ useMemory })} />
      </SettingRow>
      <SettingRow
        stack
        label="Saved memories"
        description={memories.length ? `${memories.length} saved. Remove any you no longer want it to use.` : "Nothing saved yet. Ask Poteto to remember something in any chat."}
      >
        <div className="flex w-full flex-col gap-3">
          {memories.length > 0 && <MemoryChips memories={memories} onForget={onForget} label="Saved to memory" />}
          {memories.length > 0 && (
            <Confirm
              container={container}
              trigger={
                <Button variant="secondary" size="sm" className="self-start">
                  <Trash2Icon aria-hidden data-icon="inline-start" />
                  Clear all
                </Button>
              }
              title="Clear all memories?"
              description={`Poteto forgets all ${memories.length} saved memories. Chats stay as they are.`}
              action="Clear memories"
              onConfirm={onClear}
            />
          )}
        </div>
      </SettingRow>
    </SettingGroup>
  )
}

function ToolsSection({ draft, patch, connections, onConnect }: SectionProps & { connections: Record<string, ConnectorState>; onConnect: (id: string) => void }) {
  const setTool = (id: string, on: boolean) => patch({ tools: { ...draft.tools, [id]: on } as Settings["tools"] })
  return (
    <>
      <SettingGroup title="Tools">
        {TOOLS.map((tool) => (
          <SettingRow inline key={tool.id} label={tool.label} htmlFor={`tool-${tool.id}`} description={tool.description}>
            <Switch id={`tool-${tool.id}`} checked={draft.tools[tool.id]} onCheckedChange={(on) => setTool(tool.id, on)} />
          </SettingRow>
        ))}
      </SettingGroup>
      <SettingGroup title="Connectors">
        {CONNECTORS.map((c) => {
          const state = connections[c.id]
          return (
            <div key={c.id} className="flex items-center gap-3 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-wash text-ink-3">
                <c.icon aria-hidden className="size-4" />
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-label font-medium text-foreground">{c.label}</span>
                <span className="truncate text-ui text-muted-foreground">{state === "connected" ? "Connected" : c.description}</span>
              </div>
              <Button
                variant={state === "connected" ? "secondary" : "default"}
                size="sm"
                loading={state === "connecting"}
                onClick={() => onConnect(c.id)}
                aria-label={`${state === "connected" ? "Disconnect" : "Connect"} ${c.label}`}
                className="min-w-24"
              >
                {state === "connected" ? "Disconnect" : "Connect"}
              </Button>
            </div>
          )
        })}
      </SettingGroup>
    </>
  )
}

function DataSection({ draft, patch, container, chats, onDeleteChats, exportHref }: SectionProps & { chats: number; onDeleteChats: () => void; exportHref: string }) {
  const [exporting, setExporting] = React.useState<"idle" | "busy" | "ready">("idle")
  React.useEffect(() => {
    if (exporting !== "busy") return
    const timer = setTimeout(() => setExporting("ready"), 1200)
    return () => clearTimeout(timer)
  }, [exporting])

  return (
    <SettingGroup>
      <SettingRow inline label="Improve the model for everyone" htmlFor="settings-improve" description="Allow your chats to be used to train future models.">
        <Switch id="settings-improve" checked={draft.improve} onCheckedChange={(improve) => patch({ improve })} />
      </SettingRow>
      <SettingRow label="Export data" description={exporting === "ready" ? "Your export is ready. It includes settings and memories." : "A file with your settings, memories and chat list."}>
        {exporting === "ready" ? (
          <Button size="sm" nativeButton={false} render={<a href={exportHref} download="poteto-export.json" />}>
            <DownloadIcon aria-hidden data-icon="inline-start" />
            Download
          </Button>
        ) : (
          <Button variant="secondary" size="sm" loading={exporting === "busy"} onClick={() => setExporting("busy")} className="min-w-24">
            Export
          </Button>
        )}
      </SettingRow>
      <SettingRow label="Delete all chats" description={chats ? `${chats} chats in your history.` : "Your history is empty."}>
        {chats ? (
          <Confirm
            container={container}
            trigger={
              <Button variant="destructive" size="sm">
                Delete all
              </Button>
            }
            title={`Delete all ${chats} chats?`}
            description="This removes every chat from your history on all devices. It cannot be undone."
            action="Delete chats"
            onConfirm={onDeleteChats}
          />
        ) : (
          <span className="flex items-center gap-1.5 text-ui text-muted-foreground">
            <CheckIcon aria-hidden className="size-4 text-ok" />
            Deleted
          </span>
        )}
      </SettingRow>
    </SettingGroup>
  )
}

export { DataSection, MemorySection, ToolsSection }
