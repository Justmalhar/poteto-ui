"use client"

import { TaskList } from "@/components/ai/task-list"

export default function TaskListLocked() {
  return (
    <TaskList
      title="Running"
      readOnly
      defaultItems={[
        { id: "a", label: "Pull last quarter's invoices", done: true },
        { id: "b", label: "Group spend by vendor", done: true },
        { id: "c", label: "Flag renewals due in the next 60 days", done: false },
        { id: "d", label: "Draft the summary for finance", done: false },
      ]}
    />
  )
}
