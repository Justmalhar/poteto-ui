"use client"

import * as React from "react"
import { TaskList, type TaskListItem } from "@/components/ai/task-list"

export default function TaskListControlled() {
  const [items, setItems] = React.useState<TaskListItem[]>([
    { id: "1", label: "Find three venues near the office", done: false },
    { id: "2", label: "Check availability on the 14th", done: false },
    { id: "3", label: "Compare catering quotes", done: false },
    { id: "4", label: "Send the shortlist to Maya", done: false },
  ])
  const next = items.find((item) => !item.done)
  return (
    <div className="flex w-[360px] max-w-full flex-col gap-3">
      <TaskList items={items} onItemsChange={setItems} title="Offsite plan" />
      <p className="px-2 text-ui text-muted-foreground">
        {next ? (
          <>
            Poteto starts with <span className="text-foreground">{next.label.toLowerCase()}</span>.
          </>
        ) : (
          "Every step is done."
        )}
      </p>
    </div>
  )
}
