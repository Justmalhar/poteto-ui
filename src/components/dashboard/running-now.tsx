"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CheckIcon, CircleCheckIcon, CircleXIcon, MoonIcon, PauseIcon, PlayIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"

type BackgroundTaskStatus = "running" | "paused" | "done" | "failed"

type BackgroundTask = {
  id: string
  title: string
  agent?: string
  status: BackgroundTaskStatus
  /** 0 to 1. Leave it out when the task cannot estimate its progress. */
  progress?: number
  /** Seconds since the task started. */
  elapsed: number
}

type RunningNowState = "idle" | "running" | "done"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

function formatElapsed(s: number) {
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h) return `${h}h ${String(m % 60).padStart(2, "0")}m`
  return m ? `${m}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`
}

function stateOf(tasks: BackgroundTask[]): RunningNowState {
  if (tasks.some((t) => t.status === "running" || t.status === "paused")) return "running"
  return tasks.length ? "done" : "idle"
}

function TaskRow({
  task,
  onPause,
  onResume,
  onCancel,
}: { task: BackgroundTask } & Pick<RunningNowProps, "onPause" | "onResume" | "onCancel">) {
  const active = task.status === "running" || task.status === "paused"
  const pct = task.progress === undefined ? null : Math.round(task.progress * 100)
  return (
    <li className="flex flex-col gap-2 rounded-sm bg-wash-faint p-3">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-ui font-medium">{task.title}</p>
          <p className="truncate text-caption text-muted-foreground tabular-nums">
            {[task.agent, task.status === "paused" ? "Paused" : task.status === "running" ? null : task.status === "done" ? "Done" : "Failed", formatElapsed(task.elapsed)]
              .filter(Boolean)
              .join(", ")}
          </p>
        </div>
        {active ? (
          <div className="flex shrink-0 gap-1">
            {task.status === "running" ? (
              <Button variant="secondary" size="icon-xs" className="bg-wash-firm hover:bg-wash-on" aria-label={`Pause ${task.title}`} onClick={() => onPause?.(task.id)}>
                <PauseIcon />
              </Button>
            ) : (
              <Button variant="secondary" size="icon-xs" className="bg-wash-firm hover:bg-wash-on" aria-label={`Resume ${task.title}`} onClick={() => onResume?.(task.id)}>
                <PlayIcon />
              </Button>
            )}
            <Button variant="secondary" size="icon-xs" className="bg-wash-firm hover:bg-wash-on" aria-label={`Cancel ${task.title}`} onClick={() => onCancel?.(task.id)}>
              <XIcon />
            </Button>
          </div>
        ) : task.status === "done" ? (
          <CircleCheckIcon aria-hidden className="size-4 shrink-0 text-ok" />
        ) : (
          <CircleXIcon aria-hidden className="size-4 shrink-0 text-destructive" />
        )}
      </div>
      {active && (
        <div className="flex items-center gap-2">
          <Progress
            value={pct}
            aria-label={`${task.title} progress`}
            className={cn("flex-1 *:data-[slot=progress-track]:bg-track", task.status === "paused" && "opacity-50")}
          />
          <span className="w-8 text-right text-meta text-muted-foreground tabular-nums">{pct === null ? "" : `${pct}%`}</span>
        </div>
      )}
    </li>
  )
}

type RunningNowProps = Omit<React.ComponentProps<typeof Button>, "children" | "onPause"> & {
  tasks: BackgroundTask[]
  onPause?: (id: string) => void
  onResume?: (id: string) => void
  onCancel?: (id: string) => void
  /** Side of the pill the list opens on. */
  align?: "start" | "center" | "end"
}

function RunningNow({ tasks, onPause, onResume, onCancel, align = "end", className, ...props }: RunningNowProps) {
  const reduce = useReducedMotion()
  const state = stateOf(tasks)
  const active = tasks.filter((t) => t.status === "running" || t.status === "paused").length
  const label = state === "running" ? `${active} running` : state === "done" ? "All done" : "Idle"
  const measure = React.useRef<HTMLSpanElement>(null)
  const [width, setWidth] = React.useState<number>()
  // The pill's width springs between labels; the label itself is measured so the spring has a target.
  React.useEffect(() => {
    const el = measure.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setWidth(entry.borderBoxSize[0].inlineSize))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const fade = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.16 } }
    : { initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 }, transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const } }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant={state === "done" ? "outline" : "secondary"}
            size="sm"
            aria-label={`Background tasks, ${label}`}
            data-state={state}
            className={cn("overflow-hidden px-0! data-[state=idle]:text-muted-foreground", className)}
            {...props}
          />
        }
      >
        <motion.span animate={{ width: width ?? "auto" }} transition={reduce ? { duration: 0 } : SNAPPY} className="flex overflow-hidden" aria-live="polite">
          <span ref={measure} className="relative flex w-max items-center px-3">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={state} {...fade} className="flex items-center gap-1.5 whitespace-nowrap">
                {state === "running" && <Spinner aria-hidden role="presentation" className="size-3.5" />}
                {state === "done" && <CheckIcon aria-hidden className="size-3.5 text-ok" />}
                {state === "idle" && <MoonIcon aria-hidden className="size-3.5" />}
                <span className="tabular-nums">{label}</span>
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.span>
      </PopoverTrigger>
      <PopoverContent align={align} className="w-80 gap-3 p-3">
        <PopoverHeader className="px-1 pt-1">
          <PopoverTitle>Background tasks</PopoverTitle>
          <PopoverDescription className="text-caption">
            {state === "running" ? `${active} of ${tasks.length} still going` : state === "done" ? "Everything has finished" : "Nothing is running"}
          </PopoverDescription>
        </PopoverHeader>
        {tasks.length > 0 && (
          <ul className="flex max-h-80 flex-col gap-1.5 overflow-y-auto">
            {tasks.map((t) => (
              <TaskRow key={t.id} task={t} onPause={onPause} onResume={onResume} onCancel={onCancel} />
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { RunningNow, formatElapsed }
export type { BackgroundTask, BackgroundTaskStatus, RunningNowProps, RunningNowState }
