"use client"

import * as React from "react"
import { AgentSchedule, type Schedule, type ScheduleRun } from "@/components/ai/agent-schedule"
import { planOf } from "./plan"

const PRICES: Schedule = { repeat: "hourly", every: 4 }
const DIGEST: Schedule = { repeat: "weekly", days: ["mon", "thu"], time: "09:00" }

const FAILED: ScheduleRun[] = ["08:00", "04:00", "00:00"].map((time) => ({ id: time, status: "failed", time: `Today, ${time}`, note: "The shop asked for a new sign in" }))

export default function AgentScheduleTrouble() {
  const [state, setState] = React.useState<"stopped" | "active" | "paused">("stopped")
  const [runs, setRuns] = React.useState(FAILED)
  const [moved, setMoved] = React.useState<"keep" | "move">()
  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <AgentSchedule
        title="Check competitor prices"
        schedule={PRICES}
        timeZone="Lisbon time"
        plan={planOf(PRICES, 0.04)}
        status={state}
        reason="It paused after 3 failures in a row, so it stops spending. Sign in to the shop again, then test it."
        runs={runs}
        onActiveChange={(active) => setState(active ? "active" : "paused")}
        onRunNow={() => {
          setRuns([{ id: "test", status: "running", time: "Now" }, ...FAILED])
          setTimeout(() => {
            setRuns([{ id: "test", status: "done", time: "Just now", note: "214 prices read" }, ...FAILED])
            setState("paused")
          }, 1800)
        }}
      />
      <AgentSchedule
        title="Send the team digest"
        schedule={DIGEST}
        timeZone={moved === "move" ? "Tokyo time" : "Lisbon time"}
        plan={planOf(DIGEST, 0.3)}
        runs={[]}
        zoneChange={moved ? undefined : { to: "Tokyo time", detail: "You are in Tokyo now. This still runs at 09:00 in Lisbon, which is 17:00 for you." }}
        onZoneChange={setMoved}
      />
    </div>
  )
}
