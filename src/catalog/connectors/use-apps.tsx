"use client"

import * as React from "react"
import { BugIcon, CalendarIcon, ChartNoAxesColumnIcon, ContactIcon, FolderIcon, MailIcon, MessagesSquareIcon, ServerIcon, WalletIcon } from "lucide-react"
import type { Connector, ConnectorAbility, ConnectorPermission } from "@/components/templates/connectors-data"

const ME = "mara@harbor.example"

export const APPS: Connector[] = [
  {
    id: "calendar",
    name: "Calendar",
    icon: <CalendarIcon />,
    about: "Find free time and prepare for meetings",
    account: ME,
    status: "expired",
    note: "Your sign in ran out on Sunday. Meeting prep has skipped two mornings since. Your choices below are kept.",
    reads: [{ id: "events", label: "See your events", detail: "Titles, times and guests", permission: "on" }],
    changes: [{ id: "invite", label: "Create and move events", detail: "Guests get an invite from you", permission: "ask" }],
    never: ["delete a calendar", "see other people's private events"],
    usedBy: ["Meeting prep"],
    activity: [{ id: "1", kind: "read", text: "Read Friday's events for Meeting prep", when: "Fri 07:30" }],
  },
  {
    id: "mail",
    name: "Mail",
    icon: <MailIcon />,
    about: "Search your inbox and draft replies",
    account: ME,
    status: "connected",
    reads: [
      { id: "read", label: "Read your messages", detail: "All folders except Private", permission: "on" },
      { id: "files", label: "Open attachments", detail: "Up to 25 MB each", permission: "on" },
    ],
    changes: [
      { id: "draft", label: "Save drafts", detail: "Only you see them", permission: "on" },
      { id: "send", label: "Send mail as you", detail: "Goes out from your own address", permission: "ask" },
      { id: "archive", label: "Archive and label", permission: "off" },
    ],
    never: ["delete mail for good", "change your password or rules"],
    usedBy: ["Inbox triage", "Weekly review", "Supplier follow up"],
    activity: [
      { id: "1", kind: "change", text: "Saved a draft to Fennel and Co about the late delivery", when: "09:41" },
      { id: "2", kind: "read", text: "Read 14 messages for Inbox triage", when: "09:40" },
      { id: "3", kind: "read", text: "Opened invoice-0618.pdf", when: "Yesterday" },
    ],
  },
  {
    id: "files",
    name: "Files",
    icon: <FolderIcon />,
    about: "Answer from your documents",
    account: ME,
    status: "partial",
    note: "Two shared folders moved to a new owner, so the assistant cannot open them. The other 31 still work.",
    reads: [
      { id: "docs", label: "Read documents", detail: "Folders you own and folders shared with you", permission: "on" },
      { id: "shared", label: "Read the Finance and Legal folders", permission: "on", problem: "No access since Monday. The owner is now Priya Raman." },
    ],
    changes: [{ id: "create", label: "Create new documents", detail: "In a folder called Assistant", permission: "ask" }],
    never: ["delete files", "change who a file is shared with"],
    usedBy: ["Weekly review", "Contract summaries"],
    activity: [{ id: "1", kind: "read", text: "Read Q2 plan for Weekly review", when: "Mon 08:05" }],
  },
  {
    id: "issues",
    name: "Issue tracker",
    icon: <BugIcon />,
    about: "Look up bugs and file new ones",
    account: "harbor-web",
    status: "connected",
    reads: [{ id: "read", label: "Read issues and comments", detail: "The Web and Checkout projects", permission: "on" }],
    changes: [
      { id: "create", label: "File and edit issues", permission: "ask" },
      { id: "close", label: "Close issues", permission: "off" },
    ],
    never: ["delete a project"],
    usedBy: ["Bug triage"],
    activity: [{ id: "1", kind: "change", text: "Filed WEB-482 after you said yes", when: "Tue 16:20" }],
  },
  {
    id: "chat",
    name: "Team chat",
    icon: <MessagesSquareIcon />,
    about: "Catch up on channels and post updates",
    status: "available",
    reads: [
      { id: "public", label: "Read public channels", permission: "off", asked: true },
      { id: "private", label: "Read private channels you are in", detail: "People there are not told", permission: "off" },
    ],
    changes: [{ id: "post", label: "Post as you", detail: "Everyone in the channel sees it", permission: "off" }],
    never: ["read direct messages between other people"],
  },
  {
    id: "customers",
    name: "Customer records",
    icon: <ContactIcon />,
    about: "Look up accounts before a call",
    status: "blocked",
    note: "Your workspace asks an admin to approve apps with customer data. Priya Raman and Tom Okafor can.",
    reads: [{ id: "read", label: "Read accounts and contacts", permission: "off" }],
    changes: [{ id: "notes", label: "Add notes to an account", permission: "off" }],
  },
  {
    id: "billing",
    name: "Billing",
    icon: <WalletIcon />,
    about: "Check invoices and payments",
    status: "available",
    reads: [{ id: "read", label: "Read invoices and payments", permission: "off", asked: true }],
    changes: [],
    never: ["move money", "see full card numbers"],
  },
  {
    id: "analytics",
    name: "Web analytics",
    icon: <ChartNoAxesColumnIcon />,
    about: "Ask about visits and sales",
    status: "available",
    reads: [{ id: "read", label: "Read visits and sales totals", detail: "No names or addresses", permission: "off", asked: true }],
    changes: [],
  },
]

export const NEW_HERE: Connector[] = APPS.map((app) => (app.status === "blocked" ? app : { ...app, status: "available", note: undefined, account: undefined, usedBy: undefined, activity: undefined, reads: app.reads.map((ability, i) => ({ ...clear(ability), asked: i === 0 })), changes: app.changes.map(clear) }))

function clear(ability: ConnectorAbility): ConnectorAbility {
  return { ...ability, permission: "off", problem: undefined }
}

/** Stands in for your server. The first try to let the assistant send mail without asking is refused, to show a choice that was not stored. */
export function useApps(initial: Connector[]) {
  const [connectors, setConnectors] = React.useState(initial)
  const timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>>())
  const refused = React.useRef(false)
  const back = React.useRef(new Map<string, Pick<Connector, "status" | "note">>())
  const next = React.useRef(1)
  React.useEffect(() => {
    const all = timers.current
    return () => all.forEach(clearTimeout)
  }, [])

  const later = (key: string, ms: number, run: () => void) => {
    clearTimeout(timers.current.get(key))
    timers.current.set(key, setTimeout(run, ms))
  }
  const patch = (id: string, change: (app: Connector) => Partial<Connector>) => setConnectors((all) => all.map((app) => (app.id === id ? { ...app, ...change(app) } : app)))
  const patchAbility = (id: string, ability: string, change: Partial<ConnectorAbility>) => {
    const edit = (list: ConnectorAbility[]) => list.map((entry) => (entry.id === ability ? { ...entry, ...change } : entry))
    patch(id, (app) => ({ reads: edit(app.reads), changes: edit(app.changes) }))
  }

  return {
    connectors,
    onConnect: (id: string, picked: string[]) => {
      back.current.delete(id)
      patch(id, () => ({ status: "connecting" }))
      later(id, 2600, () =>
        patch(id, (app) => ({
          status: "connected",
          account: ME,
          reads: app.reads.map((ability) => ({ ...ability, permission: picked.includes(ability.id) ? "on" : "off" })),
          changes: app.changes.map((ability) => ({ ...ability, permission: picked.includes(ability.id) ? "ask" : "off" })),
        }))
      )
    },
    onCancelConnect: (id: string) => {
      clearTimeout(timers.current.get(id))
      patch(id, () => back.current.get(id) ?? { status: "available" })
    },
    onFix: (id: string) => {
      const app = connectors.find((entry) => entry.id === id)
      if (app?.status === "blocked") return patch(id, () => ({ status: "requested", note: "Sent to Priya Raman and Tom Okafor. You will get a message when one of them answers." }))
      if (app) back.current.set(id, { status: app.status, note: app.note })
      patch(id, () => ({ status: "reconnecting", note: "Finish signing in in the window that opened. Every choice below is kept." }))
      later(id, 1800, () => patch(id, (entry) => ({ status: "connected", note: undefined, reads: entry.reads.map((ability) => ({ ...ability, problem: undefined })) })))
    },
    onPermissionChange: (id: string, ability: string, permission: ConnectorPermission) => {
      patchAbility(id, ability, { saving: permission, problem: undefined })
      later(`${id}-${ability}`, 900, () => {
        const refuse = id === "mail" && ability === "send" && permission === "on" && !refused.current
        if (refuse) refused.current = true
        patchAbility(id, ability, refuse ? { saving: undefined, problem: "Not changed. The server did not answer, so it still asks first." } : { saving: undefined, permission })
      })
    },
    onTest: (id: string) => {
      patch(id, () => ({ test: { status: "running" } }))
      later(`${id}-test`, 1200, () => patch(id, (app) => ({ test: app.status === "partial" ? { status: "failed", text: "Read 1 of 2 folders. Finance and Legal said no." } : { status: "passed", text: "It works. Read one title in 0.4 seconds." } })))
    },
    onDisconnect: (id: string) => patch(id, (app) => ({ status: "available", account: undefined, note: undefined, usedBy: undefined, activity: undefined, test: undefined, reads: app.reads.map((ability, i) => ({ ...clear(ability), asked: i === 0 })), changes: app.changes.map(clear) })),
    onAdd: ({ name, url }: { name: string; url: string }) => {
      const id = `custom-${next.current++}`
      setConnectors((all) => [
        ...all,
        { id, name, icon: <ServerIcon />, about: new URL(url).host, status: "available", reads: [{ id: "search", label: "Search the catalog", detail: "The server calls it search_catalog", permission: "off", asked: true }], changes: [{ id: "update", label: "Update stock counts", detail: "The server calls it set_stock", permission: "off" }] },
      ])
      return id
    },
  }
}
