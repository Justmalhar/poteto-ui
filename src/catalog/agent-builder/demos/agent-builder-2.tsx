"use client"

import { AgentBuilder } from "@/components/templates/agent-builder"

export default function AgentBuilderPhone() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <AgentBuilder />
      </div>
    </div>
  )
}
