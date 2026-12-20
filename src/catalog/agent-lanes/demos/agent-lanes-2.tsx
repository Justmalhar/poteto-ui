"use client"

import * as React from "react"
import { AgentLanes, type AgentLane } from "@/components/dashboard/agent-lanes"
import { AGENT_LANES } from "@/components/dashboard/agent-lanes-data"

export default function AgentLanesLive() {
  const [now, setNow] = React.useState(40)
  const [lanes, setLanes] = React.useState<AgentLane[]>(AGENT_LANES)

  React.useEffect(() => {
    const id = setInterval(() => setNow((n) => (n >= 58 ? 40 : n + 0.5)), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="w-full max-w-[860px]">
      <AgentLanes
        lanes={lanes}
        now={now}
        title="Live lanes"
        onBlockSelect={(block) => {
          if (block.status !== "waiting") return
          setLanes((prev) =>
            prev.map((lane) => ({
              ...lane,
              blocks: lane.blocks.map((b) => (b.id === block.id ? { ...b, status: "done", end: now, detail: "Approved" } : b)),
            }))
          )
        }}
      />
      <p className="mt-2 text-center text-caption text-muted-foreground">Striped blocks grow until you click one to approve it</p>
    </div>
  )
}
