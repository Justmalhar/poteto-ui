"use client"

import * as React from "react"
import { AgentFunnel } from "@/components/dashboard/agent-funnel"
import { CHANNELS } from "@/components/dashboard/agent-funnel-data"

export default function AgentFunnelRetry() {
  const [state, setState] = React.useState<"failed" | "loading" | "ready">("failed")

  React.useEffect(() => {
    if (state !== "loading") return
    const timer = setTimeout(() => setState("ready"), 1600)
    return () => clearTimeout(timer)
  }, [state])

  return (
    <div className="w-full max-w-[820px]">
      <AgentFunnel
        title="From question to resolution"
        description="Support agent, Dec 7 to Dec 13"
        segments={CHANNELS}
        state={state === "failed" ? { type: "failed", title: "The numbers did not load", reason: "The analytics service timed out after 30 seconds.", onRetry: () => setState("loading") } : state}
      />
    </div>
  )
}
