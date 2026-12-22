"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { useReducedMotion } from "motion/react"
import { Switch } from "@/components/ui/switch"
import { Toggle } from "@/components/ui/toggle"
import { TaskBoardCard } from "@/components/dashboard/task-board-card"
import { TaskBoardColumn } from "@/components/dashboard/task-board-column"
import { cn } from "@/lib/utils"

type BoardColumn = { id: string; title: string }

type BoardTask = {
  id: string
  column: string
  title: string
  /** Agent that owns the task. Its initials fill the avatar. */
  agent: string
  labels: string[]
  /** Pull request or doc the task produced. */
  link?: { label: string; href: string }
}

type TaskBoardProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  columns?: BoardColumn[]
  tasks?: BoardTask[]
  defaultTasks?: BoardTask[]
  onTasksChange?: (tasks: BoardTask[]) => void
  defaultCompact?: boolean
  /** Agent assigned to tasks made with quick add. */
  newTaskAgent?: string
}

type Drag = {
  id: string
  pointerId: number
  x0: number
  y0: number
  dx: number
  dy: number
  rect: { left: number; top: number; width: number }
  active: boolean
  over: { column: string; before: string | null } | null
}

const DEFAULT_COLUMNS: BoardColumn[] = [
  { id: "backlog", title: "Backlog" },
  { id: "running", title: "Running" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" },
]

function moveTask(list: BoardTask[], id: string, column: string, before: string | null) {
  const task = list.find((t) => t.id === id)
  if (!task) return list
  const rest = list.filter((t) => t.id !== id)
  const at = before ? rest.findIndex((t) => t.id === before) : rest.findLastIndex((t) => t.column === column) + 1
  rest.splice(at < 0 ? rest.length : at, 0, { ...task, column })
  return rest
}

function TaskBoard({
  columns = DEFAULT_COLUMNS,
  tasks: tasksProp,
  defaultTasks = [],
  onTasksChange,
  defaultCompact = false,
  newTaskAgent = "you",
  className,
  ...props
}: TaskBoardProps) {
  const reduce = useReducedMotion()
  const [state, setState] = React.useState(defaultTasks)
  const tasks = tasksProp ?? state
  const [compact, setCompact] = React.useState(defaultCompact)
  const [labels, setLabels] = React.useState<string[]>([])
  const [lifted, setLifted] = React.useState<{ id: string; snapshot: BoardTask[] } | null>(null)
  const [drag, setDrag] = React.useState<Drag | null>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const rootRef = React.useRef<HTMLDivElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const added = React.useRef(0)
  const helpId = React.useId()

  const allLabels = [...new Set(tasks.flatMap((t) => t.labels))].sort()
  const matches = (t: BoardTask) => labels.length === 0 || t.labels.some((l) => labels.includes(l))
  const visibleIn = (column: string) => tasks.filter((t) => t.column === column && matches(t))
  const titleOf = (column: string) => columns.find((c) => c.id === column)?.title ?? column

  const commit = (next: BoardTask[]) => {
    setState(next)
    onTasksChange?.(next)
  }
  const where = (list: BoardTask[], id: string) => {
    const task = list.find((t) => t.id === id)!
    const col = list.filter((t) => t.column === task.column && matches(t))
    return `${titleOf(task.column)}, position ${col.findIndex((t) => t.id === id) + 1} of ${col.length}`
  }

  React.useEffect(() => {
    if (!lifted) return
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-board-card="${lifted.id}"]`)
    if (!el) return
    if (document.activeElement !== el) el.focus({ preventScroll: true })
    el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce ? "auto" : "smooth" })
  }, [lifted, tasks, reduce])

  const onCardKeyDown = (e: React.KeyboardEvent<HTMLElement>, task: BoardTask) => {
    if (e.target !== e.currentTarget) return
    if (!lifted) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault()
        setLifted({ id: task.id, snapshot: tasks })
        setAnnouncement(`Picked up ${task.title}. ${where(tasks, task.id)}. Use the arrow keys to move, Space to drop, Escape to cancel.`)
      }
      return
    }
    if (lifted.id !== task.id) return
    const col = visibleIn(task.column)
    const i = col.findIndex((t) => t.id === task.id)
    const c = columns.findIndex((x) => x.id === task.column)
    let next: BoardTask[] | null = null
    switch (e.key) {
      case "ArrowUp":
        if (i > 0) next = moveTask(tasks, task.id, task.column, col[i - 1].id)
        break
      case "ArrowDown":
        if (i < col.length - 1) next = moveTask(tasks, task.id, task.column, col[i + 2]?.id ?? null)
        break
      case "ArrowLeft":
      case "ArrowRight": {
        const target = columns[c + (e.key === "ArrowLeft" ? -1 : 1)]
        if (target) next = moveTask(tasks, task.id, target.id, visibleIn(target.id)[i]?.id ?? null)
        break
      }
      case " ":
      case "Enter":
        setLifted(null)
        setAnnouncement(`Dropped ${task.title}. ${where(tasks, task.id)}.`)
        break
      case "Escape":
        commit(lifted.snapshot)
        setLifted(null)
        setAnnouncement(`Move cancelled. ${task.title} is back in ${where(lifted.snapshot, task.id)}.`)
        break
      default:
        return
    }
    e.preventDefault()
    if (next) {
      commit(next)
      setAnnouncement(`${task.title} moved to ${where(next, task.id)}.`)
    }
  }

  const onCardBlur = (task: BoardTask) => {
    if (lifted?.id !== task.id) return
    // A move across columns remounts the card and the effect above refocuses it, so wait a tick
    // and only drop when focus really left the card.
    setTimeout(() => {
      if (rootRef.current?.querySelector(`[data-board-card="${task.id}"]`) === document.activeElement) return
      setLifted((l) => (l?.id === task.id ? null : l))
      setAnnouncement(`Dropped ${task.title}. ${where(tasks, task.id)}.`)
    })
  }

  const onPointerDown = (e: React.PointerEvent<HTMLElement>, task: BoardTask) => {
    if (e.button !== 0 || lifted?.id === task.id) return
    if (e.pointerType === "touch" && !(e.target as HTMLElement).closest("[data-drag-handle]")) return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.setPointerCapture(e.pointerId)
    setDrag({ id: task.id, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, rect: { left: r.left, top: r.top, width: r.width }, active: false, over: null })
  }

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!drag || e.pointerId !== drag.pointerId) return
    const dx = e.clientX - drag.x0
    const dy = e.clientY - drag.y0
    const active = drag.active || Math.hypot(dx, dy) > 4
    let over = drag.over
    if (active) {
      const col = document.elementsFromPoint(e.clientX, e.clientY).find((n): n is HTMLElement => n instanceof HTMLElement && !!n.dataset.boardColumn)
      if (col) {
        const cards = Array.from(col.querySelectorAll<HTMLElement>("[data-board-card]")).filter((n) => n.dataset.boardCard !== drag.id)
        const hit = cards.find((n) => {
          const r = n.getBoundingClientRect()
          return e.clientY < r.top + r.height / 2
        })
        over = { column: col.dataset.boardColumn!, before: hit?.dataset.boardCard ?? null }
      } else over = null
      // Nudge the board sideways near its edges so off-screen columns stay reachable.
      const box = scrollRef.current
      if (box) {
        const r = box.getBoundingClientRect()
        if (e.clientX < r.left + 40) box.scrollLeft -= 12
        else if (e.clientX > r.right - 40) box.scrollLeft += 12
      }
    }
    setDrag({ ...drag, dx, dy, active, over })
  }

  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    if (!drag || e.pointerId !== drag.pointerId) return
    if (drag.active && drag.over) {
      const next = moveTask(tasks, drag.id, drag.over.column, drag.over.before)
      commit(next)
      setAnnouncement(`${tasks.find((t) => t.id === drag.id)?.title} moved to ${where(next, drag.id)}.`)
    }
    setDrag(null)
  }

  const dragged = drag?.active ? tasks.find((t) => t.id === drag.id) : undefined
  const indicator = <li aria-hidden className="-my-[5px] h-0.5 rounded-full bg-pick" />

  return (
    <div ref={rootRef} data-slot="task-board" className={cn("@container/board flex min-w-0 flex-col gap-3", className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div role="group" aria-label="Filter by label" className="no-scrollbar -m-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto p-1 pr-5 [mask-image:linear-gradient(to_left,transparent,black_20px)] @2xl/board:flex-wrap @2xl/board:[mask-image:none]">
          {allLabels.map((l) => (
            <Toggle
              key={l}
              size="sm"
              variant="outline"
              pressed={labels.includes(l)}
              onPressedChange={(on) => setLabels((s) => (on ? [...s, l] : s.filter((x) => x !== l)))}
              className="h-6 shrink-0 px-2.5 text-caption"
            >
              {l}
            </Toggle>
          ))}
        </div>
        <label className="flex shrink-0 items-center gap-2 text-ui font-medium">
          <Switch size="sm" checked={compact} onCheckedChange={setCompact} />
          Compact
        </label>
      </div>

      <div ref={scrollRef} className="-mx-1 flex snap-x scroll-px-1 gap-2 overflow-x-auto px-1 pb-1">
        {columns.map((column) => {
          const col = visibleIn(column.id)
          const over = drag?.active && drag.over?.column === column.id ? drag.over : null
          return (
            <TaskBoardColumn
              key={column.id}
              column={column}
              count={col.length}
              over={!!over}
              onAdd={(title) => {
                added.current += 1
                const next = [...tasks, { id: `new-${added.current}`, column: column.id, title, agent: newTaskAgent, labels: [] }]
                commit(next)
                setAnnouncement(`Added ${title} to ${column.title}.`)
              }}
            >
              {col.map((task) => (
                <React.Fragment key={task.id}>
                  {over?.before === task.id && indicator}
                  <li>
                    <TaskBoardCard
                      task={task}
                      compact={compact}
                      lifted={lifted?.id === task.id}
                      ghost={drag?.active && drag.id === task.id}
                      tabIndex={0}
                      aria-roledescription="Draggable task"
                      aria-describedby={helpId}
                      onKeyDown={(e) => onCardKeyDown(e, task)}
                      onBlur={() => onCardBlur(task)}
                      onPointerDown={(e) => onPointerDown(e, task)}
                      onPointerMove={onPointerMove}
                      onPointerUp={onPointerUp}
                      onPointerCancel={() => setDrag(null)}
                    />
                  </li>
                </React.Fragment>
              ))}
              {over && over.before === null && indicator}
            </TaskBoardColumn>
          )
        })}
      </div>

      <p id={helpId} className="sr-only">
        Press Space to pick up a task. Use the arrow keys to move it, Space to drop it and Escape to cancel.
      </p>
      <p aria-live="assertive" className="sr-only">
        {announcement}
      </p>
      {dragged &&
        drag &&
        createPortal(
          <div
            className="pointer-events-none fixed z-50"
            style={{ left: drag.rect.left + drag.dx, top: drag.rect.top + drag.dy, width: drag.rect.width, rotate: reduce ? undefined : "2deg" }}
          >
            <TaskBoardCard task={dragged} compact={compact} overlay />
          </div>,
          document.body
        )}
    </div>
  )
}

export { DEFAULT_COLUMNS, TaskBoard, moveTask }
export type { BoardColumn, BoardTask, TaskBoardProps }
