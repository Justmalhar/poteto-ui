"use client"

import * as React from "react"
import { McpServers } from "@/components/ai/mcp-servers"
import { FIELDNOTES, LEDGERLINE, OTHERS, useServers } from "@/catalog/mcp-servers/servers"

export default function McpServersWorkspace() {
  const { servers, setServers, patch, handlers } = useServers([LEDGERLINE, FIELDNOTES, ...OTHERS])
  const waiting = servers.find((server) => server.status === "connecting")?.id

  // Stands in for the handshake. Warehouse stays down, the others come up with one tool.
  React.useEffect(() => {
    if (!waiting) return
    const id = setTimeout(
      () =>
        patch(waiting, (server) =>
          server.id === "warehouse"
            ? { ...server, status: "failed" }
            : { ...server, status: "connected", tools: [{ name: "search", description: `Search everything in ${server.name}.`, permission: "ask" }] }
        ),
      1600
    )
    return () => clearTimeout(id)
  })

  return (
    <McpServers
      className="max-w-[640px]"
      servers={servers}
      defaultOpen={["ledgerline"]}
      {...handlers}
      onConnect={(id) => patch(id, (server) => ({ ...server, status: "connecting" }))}
      onAdd={({ name, url }) => setServers((prev) => [...prev, { id: url, name, url, status: "connecting", tools: [] }])}
    />
  )
}
