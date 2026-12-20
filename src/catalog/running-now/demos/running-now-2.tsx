import { RunningNow } from "@/components/dashboard/running-now"
import { BACKGROUND_TASKS, FINISHED_TASKS } from "@/components/dashboard/running-now-data"

export default function RunningNowStates() {
  return (
    <div className="flex w-full max-w-[560px] flex-wrap items-center justify-center gap-3 rounded-lg bg-card p-6">
      <RunningNow tasks={[]} align="center" />
      <RunningNow tasks={BACKGROUND_TASKS} align="center" />
      <RunningNow tasks={FINISHED_TASKS} align="center" />
    </div>
  )
}
