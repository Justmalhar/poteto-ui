import type * as React from "react"
import { BookOpenIcon, CreditCardIcon, DatabaseIcon, InboxIcon, MailIcon, MessagesSquareIcon, ScrollTextIcon, UsersIcon } from "lucide-react"
import type { Status } from "@/components/ui/status-icon"

type IntegrationNode = { id: string; name: string; detail?: string; icon: React.ReactNode }

type IntegrationEvent = {
  /** The node this event travels to or from. */
  node: string
  /** In runs from the node to the hub, out runs from the hub to the node. */
  direction: "in" | "out"
  /** What travels, in two or three words. */
  label: string
  /** What the hub is doing about it. */
  hub: string
  status?: Status
}

const SOURCE_NODES: IntegrationNode[] = [
  { id: "desk", name: "Help desk", detail: "Tickets and replies", icon: <InboxIcon /> },
  { id: "orders", name: "Orders database", detail: "Read only", icon: <DatabaseIcon /> },
  { id: "policy", name: "Policy docs", detail: "38 pages", icon: <BookOpenIcon /> },
  { id: "crm", name: "Customer records", detail: "Read only", icon: <UsersIcon /> },
]

const TARGET_NODES: IntegrationNode[] = [
  { id: "chat", name: "Team chat", detail: "Asks for approval", icon: <MessagesSquareIcon /> },
  { id: "payments", name: "Payments", detail: "After a yes", icon: <CreditCardIcon /> },
  { id: "email", name: "Email", detail: "After a yes", icon: <MailIcon /> },
  { id: "log", name: "Audit log", detail: "Every step", icon: <ScrollTextIcon /> },
]

const INTEGRATION_EVENTS: IntegrationEvent[] = [
  { node: "desk", direction: "in", label: "Ticket 4417", hub: "Reading the ticket" },
  { node: "orders", direction: "in", label: "Order, $84.00", hub: "Checking the order" },
  { node: "policy", direction: "in", label: "Refund rules", hub: "Checking the rules" },
  { node: "crm", direction: "in", label: "Marta Oliveira", hub: "Finding the customer" },
  { node: "chat", direction: "out", label: "Approve refund?", hub: "Waiting on Dana", status: "waiting" },
  { node: "chat", direction: "in", label: "Approved", hub: "Dana said yes", status: "done" },
  { node: "payments", direction: "out", label: "Refund $84.00", hub: "Sending the refund" },
  { node: "email", direction: "out", label: "Reply to Marta", hub: "Writing to Marta" },
  { node: "log", direction: "out", label: "8 steps logged", hub: "Refund finished", status: "done" },
]

export { SOURCE_NODES, TARGET_NODES, INTEGRATION_EVENTS }
export type { IntegrationNode, IntegrationEvent }
