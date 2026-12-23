"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { TaskList, type TaskListItem } from "@/components/ai/task-list"

const ITEMS: TaskListItem[] = [
  { id: "a", label: "Collect the March invoices", done: true },
  { id: "b", label: "Match them to bank payments", done: false, state: "blocked", reason: "The bank connection expired on Monday. Sign in again to go on." },
  { id: "c", label: "Check two invoices with the same number", done: false, added: true, reason: "Found INV-0418 twice, from different vendors." },
  { id: "d", label: "Convert foreign amounts", done: false, state: "skipped", reason: "Every invoice is in dollars." },
  { id: "e", label: "Draft the summary for finance", done: false },
]

export default function TaskListChanges() {
  const [items, setItems] = React.useState(ITEMS)
  const stuck = items.some((item) => item.state === "blocked")
  return (
    <TaskList
      title="Close March"
      items={items}
      onItemsChange={setItems}
      footer={
        <Button size="sm" disabled={!stuck} onClick={() => setItems((all) => all.map((item) => (item.state === "blocked" ? { ...item, state: undefined, reason: undefined } : item)))}>
          {stuck ? "Reconnect the bank" : "Bank connected"}
        </Button>
      }
    />
  )
}
