"use client"

import { McpServers } from "@/components/ai/mcp-servers"
import { CRM, useServers } from "@/catalog/mcp-servers/servers"

export default function McpServersLargeServer() {
  const { servers, handlers } = useServers([CRM])
  return <McpServers className="max-w-[600px]" servers={servers} defaultOpen={["tidewater"]} onPermissionChange={handlers.onPermissionChange} />
}
