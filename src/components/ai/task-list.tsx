"use client"

import * as React from "react"
import { MotionConfig, Reorder, useDragControls } from "motion/react"
import { GripVerticalIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { StatusIcon } from "@/components/ui/status-icon"

type TaskListItem = {
  id: string
  label: string
  done: boolean
  /** A step that cannot go on, or that will not run. It shows a mark in place of the checkbox. */
  state?: "blocked" | "skipped"
  /** Why, in one sentence. Shown under the step. */
  reason?: string
  /** The agent added this step after the plan was made. */
  added?: boolean
}

type TaskListProps = Omit<React.ComponentProps<"div">, "children" | "title"> & {
  items?: TaskListItem[]
  defaultItems?: TaskListItem[]
  onItemsChange?: (items: TaskListItem[]) => void
  title?: React.ReactNode
  /** Locks the plan: no drag, toggle or rename. Use it once the agent starts running. */
  readOnly?: boolean
  stroke?: boolean
  footer?: React.ReactNode
}

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type RowProps = {
  item: TaskListItem
  index: number
  count: number
  readOnly: boolean
  editing: boolean
  onEdit: (editing: boolean) => void
  onChange: (patch: Partial<TaskListItem>) => void
  onMove: (to: number) => void
}

function TaskListRow({ item, index, count, readOnly, editing, onEdit, onChange, onMove }: RowProps) {
  const controls = useDragControls()
  const [dragging, setDragging] = React.useState(false)
  const [draft, setDraft] = React.useState(item.label)
  const labelRef = React.useRef<HTMLButtonElement>(null)
  const refocus = React.useRef(false)

  React.useEffect(() => {
    if (!editing && refocus.current) {
      refocus.current = false
      labelRef.current?.focus()
    }
  }, [editing])

  const finish = (save: boolean, restoreFocus = true) => {
    const next = draft.trim()
    if (save && next && next !== item.label) onChange({ label: next })
    else setDraft(item.label)
    refocus.current = restoreFocus
    onEdit(false)
  }

  return (
    <Reorder.Item
      value={item}
      dragListener={false}
      dragControls={controls}
      onDragStart={() => setDragging(true)}
      onDragEnd={() => setDragging(false)}
      transition={SNAPPY}
      data-done={item.done || undefined}
      data-dragging={dragging || undefined}
      data-state={item.state}
      className={cn(
        "group/task relative flex h-9 items-center gap-1 rounded-sm bg-card pr-2 transition-[background-color,box-shadow] duration-[160ms] select-none data-dragging:z-10 data-dragging:shadow-float",
        item.reason && "h-auto flex-wrap gap-y-0 pb-1.5"
      )}
    >
      <button
        type="button"
        aria-label={`Move ${item.label}, position ${index + 1} of ${count}. Use the arrow keys.`}
        disabled={readOnly}
        onPointerDown={(event) => {
          if (readOnly) return
          event.preventDefault()
          controls.start(event)
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" && index > 0) {
            event.preventDefault()
            onMove(index - 1)
          } else if (event.key === "ArrowDown" && index < count - 1) {
            event.preventDefault()
            onMove(index + 1)
          }
        }}
        className="hit-area grid h-9 w-6 shrink-0 cursor-grab touch-none place-items-center rounded-xs text-ink-3 outline-none transition-[color,width] duration-[160ms] ease-out-soft hover:text-foreground focus-visible:shadow-focus active:cursor-grabbing disabled:invisible disabled:w-1.5 motion-reduce:transition-none group-data-dragging/task:cursor-grabbing"
      >
        <GripVerticalIcon aria-hidden className="size-3.5" />
      </button>
      {item.state ? (
        <span className="me-1.5 grid size-[18px] shrink-0 place-items-center">
          <StatusIcon aria-hidden status={item.state === "blocked" ? "waiting" : "skipped"} />
          <span className="sr-only">{item.state === "blocked" ? "Blocked" : "Skipped"}</span>
        </span>
      ) : (
        <Checkbox
          checked={item.done}
          disabled={readOnly}
          onCheckedChange={(checked) => onChange({ done: checked === true })}
          aria-label={item.label}
          className="me-1.5"
        />
      )}
      {editing ? (
        <Input
          autoFocus
          value={draft}
          aria-label="Step name"
          onChange={(event) => setDraft(event.target.value)}
          onFocus={(event) => event.currentTarget.select()}
          onBlur={() => finish(true, false)}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || event.keyCode === 229) return
            if (event.key === "Enter") {
              event.preventDefault()
              finish(true)
            } else if (event.key === "Escape") {
              event.preventDefault()
              finish(false)
            }
          }}
          className="h-7 min-w-0 flex-1 rounded-xs px-1.5 text-title md:text-ui"
        />
      ) : (
        <button
          ref={labelRef}
          type="button"
          disabled={readOnly}
          aria-label={`Rename ${item.label}`}
          onClick={() => {
            setDraft(item.label)
            onEdit(true)
          }}
          className="min-w-0 flex-1 truncate rounded-xs px-1.5 py-1 text-left text-ui font-medium text-foreground outline-none transition-colors duration-[160ms] hover:bg-wash-faint focus-visible:shadow-focus disabled:hover:bg-transparent group-data-done/task:text-muted-foreground group-data-[state=skipped]/task:text-muted-foreground"
        >
          {item.label}
        </button>
      )}
      {item.added && (
        <Badge variant="secondary" className="h-4.5 px-1.5">
          Added
        </Badge>
      )}
      {/* Starts under the label: the checkbox and its gap, after the grip. */}
      {item.reason && (
        <p className={cn("-mt-1 basis-full pr-1.5 text-caption font-normal text-pretty wrap-break-word text-muted-foreground", readOnly ? "pl-[44px]" : "pl-[62px]")}>{item.reason}</p>
      )}
    </Reorder.Item>
  )
}

function TaskList({
  items: itemsProp,
  defaultItems = [],
  onItemsChange,
  title = "Plan",
  readOnly = false,
  stroke = true,
  footer,
  className,
  ...props
}: TaskListProps) {
  const [inner, setInner] = React.useState(defaultItems)
  const items = itemsProp ?? inner
  const [editing, setEditing] = React.useState<string | null>(null)
  const done = items.filter((item) => item.done).length
  const blocked = items.filter((item) => item.state === "blocked").length
  const skipped = items.filter((item) => item.state === "skipped").length

  const commit = (next: TaskListItem[]) => {
    if (itemsProp === undefined) setInner(next)
    onItemsChange?.(next)
  }

  const move = (from: number, to: number) => {
    const next = items.slice()
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    commit(next)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        data-slot="task-list"
        data-readonly={readOnly || undefined}
        className={cn("flex w-[360px] max-w-full flex-col rounded-lg bg-card p-2 text-card-foreground", stroke && "shadow-ring", className)}
        {...props}
      >
        <div className="flex items-baseline justify-between gap-3 px-2.5 pt-1.5 pb-2">
          <span className="text-title font-medium">{title}</span>
          <span className="text-caption text-muted-foreground tabular-nums" aria-live="polite">
            {done} of {items.length} done
            {blocked > 0 && `, ${blocked} blocked`}
            {skipped > 0 && `, ${skipped} skipped`}
          </span>
        </div>
        <Reorder.Group axis="y" values={items} onReorder={commit} className="flex flex-col gap-0.5">
          {items.map((item, index) => (
            <TaskListRow
              key={item.id}
              item={item}
              index={index}
              count={items.length}
              readOnly={readOnly}
              editing={editing === item.id}
              onEdit={(on) => setEditing(on ? item.id : null)}
              onChange={(patch) => commit(items.map((it) => (it.id === item.id ? { ...it, ...patch } : it)))}
              onMove={(to) => move(index, to)}
            />
          ))}
        </Reorder.Group>
        {footer && <div className="flex items-center justify-end gap-2 px-1 pt-3 pb-1">{footer}</div>}
      </div>
    </MotionConfig>
  )
}

export { TaskList }
export type { TaskListItem, TaskListProps }
