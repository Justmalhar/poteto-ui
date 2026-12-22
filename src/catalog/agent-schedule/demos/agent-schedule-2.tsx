"use client"

import * as React from "react"
import { AgentSchedule, type Schedule, type SchedulePlan } from "@/components/ai/agent-schedule"
import { planOf } from "./plan"

const FIRST: Schedule = { repeat: "monthly", day: 31, time: "18:00" }

export default function AgentScheduleNew() {
  const [schedule, setSchedule] = React.useState(FIRST)
  const [saved, setSaved] = React.useState(false)
  const [draftPlan, setDraftPlan] = React.useState<SchedulePlan | undefined>(() => planOf(FIRST, 0.85))
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <AgentSchedule
      className="max-w-[520px]"
      title="Close the books and draft the summary"
      schedule={schedule}
      timeZone="Lisbon time"
      plan={planOf(schedule, 0.85)}
      draftPlan={draftPlan}
      onDraftChange={(draft) => {
        setDraftPlan(undefined)
        clearTimeout(timer.current)
        if ("time" in draft && !draft.time) return
        timer.current = setTimeout(() => setDraftPlan(planOf(draft, 0.85)), 350)
      }}
      onSave={(next) => {
        setSchedule(next)
        setSaved(true)
      }}
      isNew={!saved}
    />
  )
}
