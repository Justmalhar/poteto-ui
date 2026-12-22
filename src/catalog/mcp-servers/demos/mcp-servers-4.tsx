"use client"

import { McpServers } from "@/components/ai/mcp-servers"
import { FIELDNOTES, OTHERS, useServers } from "@/catalog/mcp-servers/servers"

export default function McpServersNarrow() {
  const { servers, patch, handlers } = useServers([FIELDNOTES, ...OTHERS])
  return (
    <McpServers
      className="max-w-[320px]"
      servers={servers}
      defaultOpen={["fieldnotes"]}
      {...handlers}
      onConnect={(id) => patch(id, (server) => ({ ...server, status: "connecting" }))}
    />
  )
}
