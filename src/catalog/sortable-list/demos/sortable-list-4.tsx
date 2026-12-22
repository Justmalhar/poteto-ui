"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { SortableList } from "@/components/ui/sortable-list"

const SOURCES = [
  { id: "handbook", label: "Company handbook", text: "Rules everyone follows, from holidays to expenses. Read first when a question is about people." },
  { id: "tickets", label: "Solved tickets", text: "The last 90 days." },
  { id: "web", label: "Web search", text: "Only when nothing above answers the question. Results are cited." },
]

export default function SortableListForm() {
  const [sources, setSources] = React.useState(SOURCES)
  const [sent, setSent] = React.useState("")
  return (
    <form
      className="flex w-full max-w-[380px] flex-col gap-3 rounded-lg bg-card p-4 shadow-ring"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(`Saved: ${new FormData(event.currentTarget).getAll("source").join(", ")}`)
      }}
    >
      <p className="px-1 text-title font-medium">Where to look first</p>
      <SortableList aria-label="Sources" name="source" items={sources} onReorder={setSources} rowClassName="bg-wash-faint">
        {(source) => (
          <div className="py-2.5 pe-3">
            <p className="text-ui font-medium">{source.label}</p>
            <p className="text-caption font-normal text-muted-foreground">{source.text}</p>
          </div>
        )}
      </SortableList>
      <div className="flex min-h-9 items-center justify-between gap-3 px-1">
        <p role="status" className="min-w-0 truncate text-caption text-muted-foreground">{sent}</p>
        <Button type="submit">Save order</Button>
      </div>
    </form>
  )
}
