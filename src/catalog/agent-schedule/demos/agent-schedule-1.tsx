"use client"

import * as React from "react"
import { AgentSchedule, type Schedule, type SchedulePlan, type ScheduleRun } from "@/components/ai/agent-schedule"
import { planOf } from "./plan"

const RUNS: ScheduleRun[] = [
  { id: "3", status: "done", time: "Today, 08:30", note: "11 new tickets, 2 marked urgent" },
  { id: "2", status: "done", time: "Yesterday, 08:30", note: "7 new tickets" },
  { id: "1", status: "skipped", time: "Mon 12 Oct, 08:30", note: "Friday's run was still going" },
]

export default function AgentScheduleTickets() {
  const [schedule, setSchedule] = React.useState<Schedule>({ repeat: "weekly", days: ["mon", "tue", "wed", "thu", "fri"], time: "08:30" })
  const [draftPlan, setDraftPlan] = React.useState<SchedulePlan>()
  const [active, setActive] = React.useState(true)
  const [runs, setRuns] = React.useState(RUNS)
  return (
    <AgentSchedule
      className="max-w-[560px]"
      title="Sort new support tickets"
      schedule={schedule}
      timeZone="Lisbon time"
      plan={planOf(schedule, 0.12)}
      draftPlan={draftPlan}
      onDraftChange={(draft) => setDraftPlan("time" in draft && !draft.time ? undefined : planOf(draft, 0.12))}
      onSave={setSchedule}
      status={active ? "active" : "paused"}
      onActiveChange={setActive}
      runs={runs}
      onRunNow={() => {
        setRuns([{ id: "now", status: "running", time: "Now" }, ...RUNS])
        setTimeout(() => setRuns([{ id: "now", status: "done", time: "Just now", note: "3 new tickets" }, ...RUNS]), 1800)
      }}
    />
  )
}
