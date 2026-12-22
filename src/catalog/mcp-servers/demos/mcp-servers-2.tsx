"use client"

import { McpServers } from "@/components/ai/mcp-servers"
import { FIELDNOTES, useServers } from "@/catalog/mcp-servers/servers"

export default function McpServersChangedTool() {
  const { servers, handlers } = useServers([FIELDNOTES])
  return <McpServers className="max-w-[600px]" title="Review a change" servers={servers} defaultOpen={["fieldnotes"]} onPermissionChange={handlers.onPermissionChange} onReview={handlers.onReview} />
}
