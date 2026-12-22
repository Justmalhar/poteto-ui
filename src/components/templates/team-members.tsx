"use client"

import * as React from "react"
import { UserMinusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import { INVITES, MEMBERS, SEATS, WORKSPACE, initials, roleLabel, type PendingInvite, type Role, type TeamMember } from "@/components/templates/team-members-data"
import { InvitePanel, PendingPanel, RoleSelect, SeatsPanel } from "@/components/templates/team-members-invite"

type TeamMembersProps = React.ComponentProps<"div"> & {
  members?: TeamMember[]
  invites?: PendingInvite[]
  seats?: number
  workspace?: string
}

type Pending = { kind: "remove" | "transfer"; member: TeamMember }

let inviteSeq = 0

function TeamMembers({ members: initialMembers = MEMBERS, invites: initialInvites = INVITES, seats: initialSeats = SEATS, workspace = WORKSPACE, className, ...props }: TeamMembersProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [members, setMembers] = React.useState(initialMembers)
  const [invites, setInvites] = React.useState(initialInvites)
  const [seats, setSeats] = React.useState(initialSeats)
  const [pending, setPending] = React.useState<Pending | null>(null)
  const [open, setOpen] = React.useState(false)
  const latest = React.useRef(members)
  React.useEffect(() => {
    latest.current = members
  }, [members])

  const me = members.find((m) => m.you)
  const isOwner = me?.role === "owner"
  const canManage = isOwner || me?.role === "admin"

  const ask = (kind: Pending["kind"], member: TeamMember) => {
    setPending({ kind, member })
    setOpen(true)
  }

  const setRole = (member: TeamMember, role: Role) => {
    if (role === "owner") return ask("transfer", member)
    setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role } : m)))
    toasts.add({ title: "Role updated", description: `${member.name} is now ${role === "admin" ? "an" : "a"} ${roleLabel(role)}.`, type: "success" })
  }

  const confirm = () => {
    if (!pending) return
    const { member } = pending
    if (pending.kind === "transfer") {
      setMembers((prev) => prev.map((m) => (m.id === member.id ? { ...m, role: "owner" } : m.you ? { ...m, role: "admin" } : m)))
      toasts.add({ title: `${member.name} owns ${workspace}`, description: "You are an Admin now. Billing moves with ownership.", type: "success" })
    } else {
      const index = members.findIndex((m) => m.id === member.id)
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
      const toastId = toasts.add({
        title: `${member.name} was removed`,
        description: "Their seat is free again.",
        actionProps: {
          children: "Undo",
          onClick: () => {
            toasts.close(toastId)
            const next = [...latest.current]
            next.splice(Math.min(index, next.length), 0, member)
            setMembers(next)
          },
        },
      })
    }
    setOpen(false)
  }

  const revoke = (invite: PendingInvite) => {
    setInvites((prev) => prev.filter((i) => i.id !== invite.id))
    const toastId = toasts.add({
      title: "Invite revoked",
      description: `The link sent to ${invite.email} no longer works.`,
      actionProps: {
        children: "Undo",
        onClick: () => {
          toasts.close(toastId)
          setInvites((prev) => [...prev, invite])
        },
      },
    })
  }

  const columns: DataTableColumn<TeamMember>[] = [
    {
      id: "member",
      header: "Member",
      value: (m) => `${m.name} ${m.email}`,
      sortable: true,
      hideable: false,
      cell: (m) => (
        <span className="flex min-w-0 items-center gap-3">
          <Avatar size="sm" className="size-8">
            <AvatarFallback>{initials(m.name)}</AvatarFallback>
          </Avatar>
          <span className="flex min-w-0 flex-col">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-ui font-medium text-foreground">{m.name}</span>
              {m.you && <Badge variant="secondary">You</Badge>}
            </span>
            <span className="truncate text-caption text-muted-foreground">{m.email}</span>
          </span>
        </span>
      ),
    },
    {
      id: "role",
      header: "Role",
      value: (m) => roleLabel(m.role),
      width: 140,
      cell: (m) =>
        m.role === "owner" || m.you || !canManage ? (
          <span className="pl-3 text-ui text-foreground">{roleLabel(m.role)}</span>
        ) : (
          <RoleSelect value={m.role} onChange={(role) => setRole(m, role)} label={`Role for ${m.name}`} exclude={isOwner ? [] : ["owner"]} />
        ),
    },
    { id: "active", header: "Last active", value: (m) => m.idleMinutes, cell: (m) => <span className="whitespace-nowrap text-muted-foreground">{m.lastActive}</span>, sortable: true, width: 140 },
    {
      id: "actions",
      header: "",
      hideable: false,
      align: "right",
      width: 52,
      cell: (m) =>
        m.role !== "owner" && !m.you && canManage ? (
          <Button variant="ghost" size="icon-sm" aria-label={`Remove ${m.name}`} onClick={() => ask("remove", m)} className="text-ink-3 hover:text-destructive">
            <UserMinusIcon aria-hidden />
          </Button>
        ) : null,
    },
  ]

  const taken = [...members.map((m) => m.email), ...invites.map((i) => i.email)]

  return (
    <div ref={rootRef} data-slot="team-members" className={cn("@container relative flex h-full min-h-0 w-full flex-col bg-stage", className)} {...props}>
      <Toaster toastManager={toasts} contained>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-3 px-3 pt-5 pb-10 @md:px-6 @md:pt-8">
            <header className="flex flex-col gap-1 px-1 pb-2">
              <h1 className="font-display text-heading font-semibold tracking-tight text-foreground @lg:text-figure">Members</h1>
              <p className="text-ui text-pretty text-muted-foreground">Invite people to {workspace} and choose what each of them can do.</p>
            </header>

            <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-[1.6fr_1fr]">
              {canManage ? (
                <InvitePanel
                  seatsLeft={Math.max(0, seats - members.length - invites.length)}
                  taken={taken}
                  onInvite={(emails, role) => {
                    setInvites((prev) => [...prev, ...emails.map((email) => ({ id: `new-${++inviteSeq}`, email, role, sent: "Sent just now" }))])
                    toasts.add({
                      title: emails.length > 1 ? `${emails.length} invites sent` : "Invite sent",
                      description: emails.length > 1 ? `Each joins as ${role === "admin" ? "an" : "a"} ${roleLabel(role)}.` : `${emails[0]} joins as ${role === "admin" ? "an" : "a"} ${roleLabel(role)}.`,
                      type: "success",
                    })
                  }}
                />
              ) : (
                <DashboardPanel title="Invite people" description="Only owners and admins can invite" />
              )}
              <SeatsPanel
                members={members.length}
                pending={invites.length}
                seats={seats}
                onAddSeats={() => {
                  setSeats((s) => s + 5)
                  toasts.add({ title: "5 seats added", description: "They are billed from today, prorated to your renewal.", type: "success" })
                }}
              />
            </div>

            <PendingPanel invites={invites} onRevoke={revoke} />

            <DashboardPanel title="People" description={`${members.length} in ${workspace}`}>
              <DataTable
                label="Workspace members"
                columns={columns}
                data={members}
                getRowId={(m) => m.id}
                searchPlaceholder="Search by name or email"
                defaultPageSize={10}
                minWidth={600}
                empty={{ title: "No members", description: "Invite someone to get started." }}
              />
            </DashboardPanel>
          </div>
        </div>

        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogContent container={rootRef}>
            {pending && (
              <>
                <AlertDialogHeader>
                  <AlertDialogTitle>{pending.kind === "remove" ? `Remove ${pending.member.name}?` : `Make ${pending.member.name} the owner?`}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {pending.kind === "remove"
                      ? `They lose access to ${workspace} chats, projects and agents right away. Chats they shared stay with the workspace.`
                      : `${workspace} has one owner. ${pending.member.name} takes over billing and can delete the workspace, and you become an Admin.`}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <Button variant={pending.kind === "remove" ? "destructive" : "default"} onClick={confirm}>
                    {pending.kind === "remove" ? "Remove" : "Transfer ownership"}
                  </Button>
                </AlertDialogFooter>
              </>
            )}
          </AlertDialogContent>
        </AlertDialog>
      </Toaster>
    </div>
  )
}

export { TeamMembers }
export type { TeamMembersProps }
