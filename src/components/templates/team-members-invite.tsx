"use client"

import * as React from "react"
import { CheckIcon, MailIcon, SendIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { EMAIL_RE, ROLES, roleLabel, type PendingInvite, type Role } from "@/components/templates/team-members-data"

const SEND_MS = 800
const ROLE_ITEMS = ROLES.map((r) => ({ value: r.value, label: r.label }))

function RoleSelect({
  value,
  onChange,
  label,
  exclude = [],
  size = "sm",
  className,
}: {
  value: Role
  onChange: (role: Role) => void
  label: string
  exclude?: Role[]
  size?: "sm" | "default"
  className?: string
}) {
  return (
    <Select items={ROLE_ITEMS} value={value} onValueChange={(v) => v && onChange(v as Role)}>
      <SelectTrigger size={size} aria-label={label} className={cn("w-28", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="min-w-72" alignItemWithTrigger={false} align="start">
        {ROLES.filter((r) => !exclude.includes(r.value)).map((r) => (
          <SelectItem key={r.value} value={r.value} className="h-auto py-2">
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-ui font-medium text-foreground">{r.label}</span>
              <span className="truncate text-caption text-muted-foreground">{r.description}</span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function InvitePanel({
  seatsLeft,
  taken,
  onInvite,
}: {
  seatsLeft: number
  /** Emails already in the workspace or invited. */
  taken: string[]
  onInvite: (emails: string[], role: Role) => void
}) {
  const [value, setValue] = React.useState("")
  const [role, setRole] = React.useState<Role>("member")
  const [error, setError] = React.useState<string | null>(null)
  const [sending, setSending] = React.useState<string[] | null>(null)

  React.useEffect(() => {
    if (!sending) return
    const timer = setTimeout(() => {
      onInvite(sending, role)
      setSending(null)
      setValue("")
    }, SEND_MS)
    return () => clearTimeout(timer)
  }, [sending, role, onInvite])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const emails = [...new Set(value.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean))]
    const bad = emails.find((e) => !EMAIL_RE.test(e))
    const dupe = emails.find((e) => taken.includes(e))
    if (!emails.length) return setError("Enter an email address.")
    if (bad) return setError(`${bad} is not a valid email.`)
    if (dupe) return setError(`${dupe} is already in the workspace or invited.`)
    if (emails.length > seatsLeft) return setError(seatsLeft ? `Only ${seatsLeft} ${seatsLeft === 1 ? "seat is" : "seats are"} left. Add seats or invite fewer people.` : "Every seat is taken. Add seats to invite more people.")
    setSending(emails)
  }

  return (
    <DashboardPanel title="Invite people" description="Separate several emails with commas">
      <form noValidate onSubmit={submit} className="flex flex-col gap-2">
        <div className="flex flex-col gap-2 @md/panel:flex-row">
          <Input
            type="text"
            inputMode="email"
            autoComplete="off"
            aria-label="Emails to invite"
            placeholder="name@company.com"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError(null)
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "invite-error" : undefined}
            className="min-w-0 @md/panel:flex-1"
          />
          <div className="flex gap-2">
            <RoleSelect value={role} onChange={setRole} label="Role for new members" exclude={["owner"]} size="default" className="flex-1 @md/panel:flex-none" />
            <Button type="submit" loading={sending !== null} className="min-w-24">
              <SendIcon aria-hidden data-icon="inline-start" />
              Invite
            </Button>
          </div>
        </div>
        <FieldError id="invite-error">{error}</FieldError>
      </form>
    </DashboardPanel>
  )
}

function SeatsPanel({ members, pending, seats, onAddSeats }: { members: number; pending: number; seats: number; onAddSeats: () => void }) {
  const used = members + pending
  const full = used >= seats
  return (
    <DashboardPanel
      title="Seats"
      description={`${members} members and ${pending} pending invites`}
      action={full ? <Badge variant="warn">Full</Badge> : <Badge variant="secondary">{seats - used} left</Badge>}
    >
      <p className="flex items-baseline gap-1.5">
        <span className="text-figure font-medium text-foreground tabular-nums">{used}</span>
        <span className="text-ui text-muted-foreground">of {seats} seats used</span>
      </p>
      <div
        role="meter"
        aria-label="Seats used"
        aria-valuemin={0}
        aria-valuemax={seats}
        aria-valuenow={Math.min(used, seats)}
        aria-valuetext={`${used} of ${seats} seats used, ${pending} pending`}
        className="h-2 w-full rounded-full bg-track"
      >
        <div
          className="flex h-full gap-0.5 overflow-hidden rounded-full transition-[width] duration-[420ms] ease-out-soft motion-reduce:transition-none"
          style={{ width: `${Math.min(used / seats, 1) * 100}%` }}
        >
          <span className="h-full basis-0 bg-foreground transition-[flex-grow] duration-[420ms] ease-out-soft motion-reduce:transition-none" style={{ flexGrow: members }} />
          {pending > 0 && (
            <span className="h-full basis-0 bg-ink-36 transition-[flex-grow] duration-[420ms] ease-out-soft motion-reduce:transition-none" style={{ flexGrow: pending }} />
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 text-caption text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-dot bg-foreground" />
            Members
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-dot bg-ink-36" />
            Pending
          </span>
        </div>
        <Button size="sm" variant="secondary" onClick={onAddSeats}>
          Add 5 seats
        </Button>
      </div>
    </DashboardPanel>
  )
}

function InviteRow({ invite, onRevoke }: { invite: PendingInvite; onRevoke: () => void }) {
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle")
  React.useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState(state === "sending" ? "sent" : "idle"), state === "sending" ? SEND_MS : 2400)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3 first:pt-0 last:pb-0">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-wash text-ink-3">
        <MailIcon aria-hidden className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 basis-44 flex-col">
        <span className="truncate text-label font-medium text-foreground">{invite.email}</span>
        <span className="truncate text-caption text-muted-foreground" aria-live="polite">
          {roleLabel(invite.role)}, {state === "sent" ? "sent again just now" : invite.sent.toLowerCase()}
        </span>
      </div>
      <div className="-mr-3 ml-auto flex items-center gap-1">
        <Button variant="ghost" size="sm" loading={state === "sending"} disabled={state === "sent"} onClick={() => setState("sending")} className="min-w-20">
          {state === "sent" ? (
            <>
              <CheckIcon aria-hidden data-icon="inline-start" className="text-ok" />
              Sent
            </>
          ) : (
            "Resend"
          )}
        </Button>
        <Button variant="ghost" size="sm" onClick={onRevoke} className="text-destructive-ink hover:bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))]">
          Revoke
        </Button>
      </div>
    </li>
  )
}

function PendingPanel({ invites, onRevoke }: { invites: PendingInvite[]; onRevoke: (invite: PendingInvite) => void }) {
  if (!invites.length) return null
  return (
    <DashboardPanel title="Pending invites" description="Invites expire after 14 days">
      <ul className="flex flex-col divide-y divide-border">
        {invites.map((invite) => (
          <InviteRow key={invite.id} invite={invite} onRevoke={() => onRevoke(invite)} />
        ))}
      </ul>
    </DashboardPanel>
  )
}

export { InvitePanel, PendingPanel, RoleSelect, SeatsPanel }
