"use client"

import * as React from "react"
import { PlayIcon, PencilIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TaskList, type TaskListItem } from "@/components/ai/task-list"

const PLAN: TaskListItem[] = [
  { id: "read", label: "Read the current auth middleware", done: true },
  { id: "schema", label: "Add a sessions table with an expiry index", done: false },
  { id: "issue", label: "Issue tokens from the login route", done: false },
  { id: "refresh", label: "Refresh tokens five minutes before expiry", done: false },
  { id: "tests", label: "Write tests for expired and revoked sessions", done: false },
  { id: "docs", label: "Update the README with the new env vars", done: false },
]

export default function TaskListEdit() {
  const [running, setRunning] = React.useState(false)
  return (
    <TaskList
      defaultItems={PLAN}
      readOnly={running}
      footer={
        <Button size="sm" variant={running ? "secondary" : "default"} onClick={() => setRunning((r) => !r)}>
          {running ? <PencilIcon data-icon="inline-start" aria-hidden /> : <PlayIcon data-icon="inline-start" aria-hidden />}
          {running ? "Edit plan" : "Run plan"}
        </Button>
      }
    />
  )
}
