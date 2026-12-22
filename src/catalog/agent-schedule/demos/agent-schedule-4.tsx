"use client"

import * as React from "react"
import { AgentSchedule, type Schedule, type SchedulePlan } from "@/components/ai/agent-schedule"
import { planOf } from "./plan"

const clock = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number)
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours < 12 ? "am" : "pm"}`
}

const planIn12 = (schedule: Schedule) => {
  const plan = planOf(schedule, 0.22)
  return { ...plan, next: plan.next.map((run) => run.replace(/\d\d:\d\d/, clock)) }
}

export default function AgentScheduleNarrow() {
  const [schedule, setSchedule] = React.useState<Schedule>({ repeat: "weekly", days: ["tue", "fri"], time: "16:00" })
  const [draftPlan, setDraftPlan] = React.useState<SchedulePlan>()
  const [active, setActive] = React.useState(false)
  return (
    <AgentSchedule
      className="max-w-[320px]"
      title="Write release notes from merged work"
      schedule={schedule}
      timeZone="Lisbon time"
      formatTime={clock}
      plan={planIn12(schedule)}
      draftPlan={draftPlan}
      onDraftChange={(draft) => setDraftPlan("time" in draft && !draft.time ? undefined : planIn12(draft))}
      onSave={setSchedule}
      status={active ? "active" : "paused"}
      onActiveChange={setActive}
      runs={[{ id: "a", status: "done", time: "Fri 9 Oct, 4:00 pm", note: "Draft for 14 changes" }]}
    />
  )
}
