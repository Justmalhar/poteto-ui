"use client"

import * as React from "react"
import { PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { BoardColumn } from "@/components/dashboard/task-board"
import { cn } from "@/lib/utils"

type TaskBoardColumnProps = {
  column: BoardColumn
  count: number
  /** Pointer is over this column during a drag. */
  over?: boolean
  onAdd: (title: string) => void
  children: React.ReactNode
}

function TaskBoardColumn({ column, count, over, onAdd, children }: TaskBoardColumnProps) {
  const [adding, setAdding] = React.useState(false)
  const [title, setTitle] = React.useState("")
  const headingId = React.useId()

  const submit = () => {
    if (title.trim()) onAdd(title.trim())
    setTitle("")
  }

  return (
    <section
      data-board-column={column.id}
      aria-labelledby={headingId}
      className={cn(
        "flex min-w-56 flex-1 basis-0 snap-start flex-col gap-2 rounded-md bg-wash-faint p-2 transition-[background-color,box-shadow] duration-[160ms]",
        over && "bg-wash shadow-[inset_0_0_0_1px_var(--ring)]"
      )}
    >
      <header className="flex h-7 items-center gap-2 px-1">
        <h3 id={headingId} className="text-ui font-medium">
          {column.title}
        </h3>
        <span className="text-caption text-muted-foreground tabular-nums">{count}</span>
      </header>
      <ul className="flex min-h-12 flex-col gap-2">{children}</ul>
      {adding ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="rounded-sm bg-card p-2 shadow-ring"
        >
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setTitle("")
                setAdding(false)
              }
            }}
            onBlur={() => {
              submit()
              setAdding(false)
            }}
            aria-label={`New task in ${column.title}`}
            placeholder="Describe the task, then Enter"
            className="h-7 w-full bg-transparent px-1 text-ui outline-none placeholder:text-muted-foreground"
          />
        </form>
      ) : (
        <Button variant="ghost" size="sm" className="justify-start text-muted-foreground" onClick={() => setAdding(true)}>
          <PlusIcon data-icon="inline-start" />
          Add task<span className="sr-only"> to {column.title}</span>
        </Button>
      )}
    </section>
  )
}

export { TaskBoardColumn }
