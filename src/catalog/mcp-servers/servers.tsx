"use client"

import * as React from "react"
import { ContactRoundIcon, DatabaseIcon, MailIcon, NotebookPenIcon, ReceiptTextIcon, ShipIcon } from "lucide-react"
import type { McpPermission, McpServer, McpTool } from "@/components/ai/mcp-servers"

export const LEDGERLINE: McpServer = {
  id: "ledgerline",
  name: "Ledgerline", icon: <ReceiptTextIcon />,
  url: "https://mcp.ledgerline.example",
  status: "connected",
  tools: [
    { name: "find_invoices", description: "Look up invoices by customer, date or amount.", permission: "allow" },
    { name: "read_customer", description: "Read one customer with their plan and contacts.", permission: "allow" },
    { name: "send_reminder", description: "Email a customer about an unpaid invoice.", permission: "ask", writes: true },
    { name: "refund_payment", description: "Return a payment to the card it came from.", permission: "off", writes: true },
  ],
}

export const FIELDNOTES: McpServer = {
  id: "fieldnotes",
  name: "Fieldnotes", icon: <NotebookPenIcon />,
  url: "https://fieldnotes.example/mcp",
  status: "connected",
  tools: [
    {
      name: "share_page",
      description: "Share a page with anyone who has the link, inside or outside the workspace.",
      approvedDescription: "Share a page with people in your workspace.",
      permission: "allow",
      writes: true,
    },
    { name: "search_pages", description: "Search every page you can open.", permission: "allow" },
    { name: "append_to_page", description: "Add text to the end of a page.", permission: "ask", writes: true },
  ],
}

export const OTHERS: McpServer[] = [
  { id: "harbor", name: "Harbor CI", icon: <ShipIcon />, url: "https://mcp.harborci.example", status: "expired", tools: [] },
  { id: "northpost", name: "Northpost Mail", icon: <MailIcon />, url: "https://mcp.northpost.example", status: "sign-in", tools: [] },
  { id: "warehouse", name: "Warehouse", icon: <DatabaseIcon />, url: "http://localhost:7420/mcp", status: "failed", error: "Nothing answered at localhost:7420. Start the server on this computer, then try again.", tools: [] },
]

const NOUNS = ["account", "contact", "deal", "email", "file", "meeting", "note", "quote", "report", "task"]
const VERBS: [string, string, McpPermission][] = [
  ["get", "Read", "allow"],
  ["list", "List all", "allow"],
  ["search", "Search", "allow"],
  ["count", "Count", "allow"],
  ["export", "Save as a spreadsheet:", "ask"],
  ["create", "Create new", "ask"],
  ["update", "Change fields on", "ask"],
  ["assign", "Pick an owner for", "ask"],
  ["archive", "Hide old", "ask"],
  ["delete", "Permanently delete", "off"],
]

export const CRM: McpServer = {
  id: "tidewater",
  name: "Tidewater CRM", icon: <ContactRoundIcon />,
  url: "https://mcp.tidewater.example",
  status: "connected",
  tools: NOUNS.flatMap((noun) => VERBS.map(([verb, text, permission], i): McpTool => ({ name: `${verb}_${noun}`, description: `${text} ${noun}s.`, permission, writes: i > 4 }))),
}

export function useServers(initial: McpServer[]) {
  const [servers, setServers] = React.useState(initial)
  const patch = (id: string, change: (server: McpServer) => McpServer) => setServers((prev) => prev.map((server) => (server.id === id ? change(server) : server)))
  return {
    servers,
    setServers,
    patch,
    handlers: {
      onPermissionChange: (id: string, names: string[], permission: McpPermission) =>
        patch(id, (server) => ({ ...server, tools: server.tools.map((tool) => (names.includes(tool.name) ? { ...tool, permission } : tool)) })),
      onReview: (id: string, name: string, approve: boolean) =>
        patch(id, (server) => ({
          ...server,
          tools: server.tools.map((tool) => (tool.name === name ? { ...tool, approvedDescription: undefined, permission: approve ? tool.permission : "off" } : tool)),
        })),
      onRemove: (id: string) => setServers((prev) => prev.filter((server) => server.id !== id)),
    },
  }
}
