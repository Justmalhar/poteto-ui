"use client"

import { AgentWorkspace } from "@/components/templates/agent-workspace"

export default function AgentWorkspaceDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AgentWorkspace />
    </div>
  )
}
