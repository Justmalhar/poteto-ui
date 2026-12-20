"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"
import { RunningNow, type BackgroundTask } from "@/components/dashboard/running-now"
import { BACKGROUND_TASKS } from "@/components/dashboard/running-now-data"
import { Button } from "@/components/ui/button"

// Seeded step sizes, so every task moves at its own steady pace.
const STEP = [0.07, 0.05, 0.06, 0.09]

export default function RunningNowHeader() {
  const [tasks, setTasks] = React.useState<BackgroundTask[]>(BACKGROUND_TASKS)

  React.useEffect(() => {
    const id = setInterval(() => {
      setTasks((prev) =>
        prev.map((t, i) => {
          if (t.status !== "running") return t
          const progress = Math.min(1, (t.progress ?? 0) + STEP[i % STEP.length])
          return { ...t, elapsed: t.elapsed + 1, progress, status: progress >= 1 ? "done" : "running" }
        })
      )
    }, 1000)
    return () => clearInterval(id)
  }, [])

  const set = (id: string, patch: Partial<BackgroundTask>) => setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))

  return (
    <div className="flex w-full max-w-[640px] items-center gap-2 rounded-lg bg-card py-2 pr-2 pl-4">
      <span className="min-w-0 flex-1 truncate text-label font-medium">Acme workspace</span>
      <Button variant="ghost" size="icon-sm" aria-label="Start the tasks again" onClick={() => setTasks(BACKGROUND_TASKS)}>
        <RotateCcwIcon />
      </Button>
      <RunningNow
        tasks={tasks}
        onPause={(id) => set(id, { status: "paused" })}
        onResume={(id) => set(id, { status: "running" })}
        onCancel={(id) => setTasks((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  )
}
