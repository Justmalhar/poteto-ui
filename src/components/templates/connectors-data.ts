import type { Status } from "@/components/ui/status-icon"

/** What the assistant may do with one ability. Reading is on or off. A change can also ask first. */
export type ConnectorPermission = "on" | "ask" | "off"

export type ConnectorAbility = {
  id: string
  /** What it does in plain words, such as "Read your messages". */
  label: string
  /** The limit or the detail that matters, such as "Titles and times, not guests". */
  detail?: string
  /** What the server has stored. */
  permission: ConnectorPermission
  /** Ticked at first in the form shown before connecting. Leave it out for anything sensitive. */
  asked?: boolean
  /** The choice that is being stored. The control keeps the old value until this is gone. */
  saving?: ConnectorPermission
  /** Why the last change was not stored, or why the ability does not work now. */
  problem?: string
}

/**
 * available: not connected. connecting: waiting for the app's own sign in. partial: connected, with abilities that do not work.
 * reconnecting: signing in again, with every choice kept. blocked: an admin has to allow it. requested: the admin was asked.
 */
export type ConnectorStatus = "available" | "connecting" | "connected" | "partial" | "expired" | "failed" | "reconnecting" | "blocked" | "requested"

export type Connector = {
  id: string
  name: string
  icon?: React.ReactNode
  /** What it is good for, in one line. */
  about: string
  status: ConnectorStatus
  /** Whose account it uses, such as "mara@harbor.example". */
  account?: string
  /** What happened and what it affects, for every status that needs a person. */
  note?: string
  reads: ConnectorAbility[]
  changes: ConnectorAbility[]
  /** What it cannot do whatever the switches say. */
  never?: string[]
  /** Agents and chats that rely on it. */
  usedBy?: string[]
  /** What it did last, newest first. Times are text. */
  activity?: { id: string; kind: "read" | "change"; text: string; when: string }[]
  test?: { status: "running" | "passed" | "failed"; text?: string }
}

export const STATUS: Record<ConnectorStatus, { label: string; icon: Status | null; action?: string }> = {
  available: { label: "Not connected", icon: null },
  connecting: { label: "Waiting for sign in", icon: "running" },
  connected: { label: "Connected", icon: "done" },
  partial: { label: "Partly working", icon: "warning", action: "Fix access" },
  expired: { label: "Signed out", icon: "warning", action: "Sign in again" },
  failed: { label: "Not responding", icon: "failed", action: "Try again" },
  reconnecting: { label: "Waiting for sign in", icon: "running" },
  blocked: { label: "Needs an admin", icon: null, action: "Ask for access" },
  requested: { label: "Waiting for an admin", icon: "queued" },
}

export const needsYou = ({ status }: Pick<Connector, "status">) => status === "partial" || status === "expired" || status === "failed" || status === "reconnecting"
export const isConnected = (connector: Pick<Connector, "status">) => connector.status === "connected" || needsYou(connector)

/** One honest line about what the assistant may do right now. */
export function accessOf({ reads, changes, status }: Connector) {
  if (!isConnected({ status })) return ""
  const canRead = reads.some((ability) => ability.permission !== "off")
  const free = changes.filter((ability) => ability.permission === "on").length
  const asks = changes.some((ability) => ability.permission === "ask")
  if (!canRead && !free && !asks) return "Everything is off"
  const change = free > 0 ? (asks ? "some changes allowed" : "changes allowed") : asks ? "asks before changes" : "changes nothing"
  return canRead ? `Reads, ${change}` : change.charAt(0).toUpperCase() + change.slice(1)
}
