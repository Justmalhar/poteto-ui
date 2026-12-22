"use client"

import * as React from "react"
import { GitPullRequestIcon, GripVerticalIcon, LinkIcon } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import type { BoardTask } from "@/components/dashboard/task-board"
import { cn } from "@/lib/utils"

const initials = (name: string) =>
  name
    .split(/[-\s]/)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")

type TaskBoardCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  task: BoardTask
  compact?: boolean
  /** The card is lifted with the keyboard. */
  lifted?: boolean
  /** The card is the placeholder left behind during a pointer drag. */
  ghost?: boolean
  /** Rendered as the floating copy under the pointer. */
  overlay?: boolean
}

function TaskBoardCard({ task, compact, lifted, ghost, overlay, className, ...props }: TaskBoardCardProps) {
  return (
    <div
      data-board-card={overlay ? undefined : task.id}
      data-lifted={lifted || undefined}
      role={overlay ? undefined : "group"}
      aria-label={overlay ? undefined : task.title}
      className={cn(
        "group/card relative flex cursor-grab flex-col gap-2 rounded-sm bg-card p-3 text-left shadow-ring outline-none transition-[box-shadow,opacity,scale] duration-[160ms] select-none focus-visible:shadow-focus motion-reduce:transition-none",
        compact && "gap-1.5 py-2",
        lifted && "scale-[1.02] shadow-float focus-visible:shadow-[var(--shadow-float),var(--shadow-focus)] motion-reduce:scale-100",
        ghost && "opacity-40",
        overlay && "pointer-events-none cursor-grabbing shadow-float",
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-2">
        <p className={cn("min-w-0 flex-1 text-ui font-medium", compact && "truncate")}>{task.title}</p>
        <span
          data-drag-handle
          aria-hidden
          className="relative -mt-0.5 -mr-1.5 grid size-5 shrink-0 touch-none place-items-center rounded-xs text-ink-52 transition-colors after:absolute after:-inset-3 group-hover/card:text-ink-3"
        >
          <GripVerticalIcon className="size-3.5" />
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-1.5">
        <Avatar size="xs" aria-hidden>
          <AvatarFallback>{initials(task.agent)}</AvatarFallback>
        </Avatar>
        <span className="min-w-0 truncate font-mono text-caption text-muted-foreground">{task.agent}</span>
        {task.link && (
          <a
            href={task.link.href}
            target="_blank"
            rel="noreferrer"
            onPointerDown={(e) => e.stopPropagation()}
            className="focus-ring ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 text-caption font-medium text-foreground underline-offset-2 hover:underline"
          >
            {task.link.label.startsWith("#") ? <GitPullRequestIcon aria-hidden className="size-3 text-ink-3" /> : <LinkIcon aria-hidden className="size-3 text-ink-3" />}
            {task.link.label}
          </a>
        )}
      </div>
      {!compact && task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.labels.map((l) => (
            <Badge key={l} variant="wash">
              {l}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}

export { TaskBoardCard }
