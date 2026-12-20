"use client"

import { AgentBuilder } from "@/components/templates/agent-builder"

export default function AgentBuilderDefault() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <AgentBuilder />
    </div>
  )
}
