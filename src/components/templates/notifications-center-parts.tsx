"use client"

import * as React from "react"
import { CheckIcon, MailIcon, MailOpenIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { SettingGroup, SettingRow } from "@/components/templates/chat-settings-row"
import { CHANNELS, TYPES, type AppNotification, type Channel, type NotificationSettings, type NotificationType } from "@/components/templates/notifications-center-data"

const TONE: Record<string, string> = {
  ok: "text-ok",
  failed: "text-destructive",
  approval: "text-warn",
}

type RowProps = {
  item: AppNotification
  onOpen: () => void
  onToggleRead: () => void
  onDismiss: () => void
  onApprove: (approved: boolean) => void
}

function NotificationRow({ item, onOpen, onToggleRead, onDismiss, onApprove }: RowProps) {
  const meta = TYPES.find((t) => t.id === item.type)!
  const Icon = meta.icon
  const tone = item.type === "run" && item.outcome ? TONE[item.outcome] : item.pending ? TONE.approval : "text-ink-3"
  const unread = !item.read
  return (
    <div
      data-unread={unread || undefined}
      className="group/row relative flex gap-3 rounded-md px-3 py-3 transition-colors duration-[160ms] has-[button[data-open]:hover]:bg-wash-faint"
    >
      <span className="relative mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-wash">
        <Icon aria-hidden className={cn("size-4", tone)} />
        {unread && <span aria-hidden className="absolute top-0 left-0 size-2.5 rounded-full bg-signal shadow-[0_0_0_2px_var(--background)]" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-start gap-2">
          <button
            type="button"
            data-open
            onClick={onOpen}
            className={cn(
              "focus-ring min-w-0 flex-1 rounded-xs text-left text-label outline-none after:absolute after:inset-0 after:rounded-md",
              unread ? "font-medium text-foreground" : "font-normal text-ink-64"
            )}
          >
            {unread && <span className="sr-only">Unread: </span>}
            {item.title}
          </button>
          <span className="shrink-0 pt-px text-caption text-muted-foreground pointer-fine:group-hover/row:invisible pointer-fine:group-focus-within/row:invisible">
            {item.time}
          </span>
        </div>
        <p className="line-clamp-2 text-ui font-normal text-muted-foreground">{item.body}</p>
        {item.type === "approval" && item.pending && (
          <div className="relative z-10 flex gap-1.5 pt-1.5">
            <Button size="sm" onClick={() => onApprove(true)}>
              Approve
            </Button>
            <Button size="sm" variant="secondary" onClick={() => onApprove(false)}>
              Decline
            </Button>
          </div>
        )}
        {item.type === "approval" && !item.pending && item.outcome && (
          <span className={cn("flex items-center gap-1 pt-0.5 text-caption", item.outcome === "ok" ? "text-ok" : "text-muted-foreground")}>
            {item.outcome === "ok" ? <CheckIcon aria-hidden className="size-3.5" /> : <XIcon aria-hidden className="size-3.5" />}
            {item.outcome === "ok" ? "Approved, the run continued" : "Declined, the run stopped"}
          </span>
        )}
      </div>
      <div className="absolute top-2 right-2 z-10 flex gap-0.5 opacity-0 transition-opacity duration-[160ms] group-hover/row:opacity-100 group-focus-within/row:opacity-100 pointer-coarse:static pointer-coarse:-mt-1 pointer-coarse:opacity-100">
        <Button variant="ghost" size="icon-sm" aria-label={unread ? `Mark ${item.title} as read` : `Mark ${item.title} as unread`} onClick={onToggleRead} className="bg-background text-ink-3 hover:text-foreground">
          {unread ? <MailOpenIcon aria-hidden /> : <MailIcon aria-hidden />}
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Dismiss ${item.title}`} onClick={onDismiss} className="bg-background text-ink-3 hover:text-foreground">
          <XIcon aria-hidden />
        </Button>
      </div>
    </div>
  )
}

function NotificationSettingsPanel({ value, onChange }: { value: NotificationSettings; onChange: (next: NotificationSettings) => void }) {
  const set = (type: NotificationType, channel: Channel, on: boolean) =>
    onChange({ ...value, types: { ...value.types, [type]: { ...value.types[type], [channel]: on } } })
  return (
    <div className="flex flex-col">
      <SettingGroup>
        <SettingRow inline label="Pause notifications" htmlFor="notify-pause" description={value.paused ? "Paused. Approvals still reach you, everything else waits." : "Hold everything except approvals while you focus."}>
          <Switch id="notify-pause" checked={value.paused} onCheckedChange={(paused) => onChange({ ...value, paused })} />
        </SettingRow>
      </SettingGroup>
      <SettingGroup title="By type">
        {TYPES.map((t) => (
          <SettingRow key={t.id} label={t.label} description={t.description} className={cn(value.paused && t.id !== "approval" && "opacity-50")}>
            <div role="group" aria-label={`${t.label} channels`} className="flex flex-wrap gap-x-4 gap-y-2">
              {CHANNELS.map((c) => (
                <label key={c.id} className="flex items-center gap-2 text-ui text-foreground">
                  <Switch size="sm" checked={value.types[t.id][c.id]} onCheckedChange={(on) => set(t.id, c.id, on)} aria-label={`${t.label} by ${c.label.toLowerCase()}`} />
                  {c.label}
                </label>
              ))}
            </div>
          </SettingRow>
        ))}
      </SettingGroup>
    </div>
  )
}

export { NotificationRow, NotificationSettingsPanel }
