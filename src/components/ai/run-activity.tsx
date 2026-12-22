"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { CheckIcon, WrenchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Spinner } from "@/components/ui/spinner"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"
import { formatDuration } from "@/components/ai/tool-call"

type RunActivityItem =
  | { type: "note"; text: string }
  | {
      type: "tool"
      name: string
      detail?: string
      icon?: React.ReactNode
      status?: "pending" | "running" | "done" | "error"
      duration?: number
    }

function formatWorked(seconds: number) {
  const whole = Math.max(1, Math.round(seconds))
  return whole < 60 ? `${whole}s` : `${Math.floor(whole / 60)}m ${whole % 60}s`
}

function ActivityTool({ item }: { item: Extract<RunActivityItem, { type: "tool" }> }) {
  const status = item.status ?? "done"
  return (
    <TraceLine status={status === "done" ? undefined : status}>
      <TraceIcon>
        {status === "running" ? (
          <Spinner aria-hidden className="size-3.5" />
        ) : status === "error" ? (
          <XIcon strokeWidth={2.5} />
        ) : (
          (item.icon ?? <WrenchIcon />)
        )}
      </TraceIcon>
      <TraceTitle>
        <span className={cn(status !== "error" && "text-foreground")}>{item.name}</span>
        {item.detail && ` ${item.detail}`}
      </TraceTitle>
      {status === "done" && <CheckIcon aria-hidden className="size-3.5 shrink-0 text-ok" strokeWidth={2.5} />}
      {item.duration !== undefined && status !== "running" && <TraceDescription className="shrink-0">{formatDuration(item.duration)}</TraceDescription>}
    </TraceLine>
  )
}

type RunActivityProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: RunActivityItem[]
  status?: "running" | "done"
  duration?: number
  defaultOpen?: boolean
  children?: React.ReactNode
}

// Uncontrolled, it stays open while the run works and folds itself when the run ends.
function RunActivity({ items, status = "done", duration, defaultOpen, className, children, ...props }: RunActivityProps) {
  const reduce = useReducedMotion()
  const running = status === "running"
  const [open, setOpen] = React.useState(defaultOpen ?? running)
  const [wasRunning, setWasRunning] = React.useState(running)
  if (wasRunning !== running) {
    setWasRunning(running)
    setOpen(running)
  }

  const tools = items.filter((item) => item.type === "tool").length
  const toolLabel = `${tools} tool ${tools === 1 ? "call" : "calls"}`

  return (
    <div data-slot="run-activity" data-status={status} className={cn("flex w-full min-w-0 flex-col gap-2", className)} {...props}>
      <TraceCollapsible open={open} onOpenChange={setOpen}>
        <TraceCollapsibleTrigger>
          {running ? (
            <span className="truncate">
              <span className="text-shimmer">Working</span>
              {tools > 0 && <span className="tabular-nums">, {toolLabel}</span>}
            </span>
          ) : (
            <span className="truncate tabular-nums">
              {duration !== undefined ? `Worked for ${formatWorked(duration)}` : "Worked"}, {toolLabel}
            </span>
          )}
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace aria-live="polite" aria-busy={running} className="py-1">
            {items.map((item, index) => (
              <motion.div
                key={index}
                className="min-w-0"
                initial={reduce ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                {item.type === "note" ? (
                  <p className="py-0.5 text-ui font-normal text-muted-foreground">{item.text}</p>
                ) : (
                  <ActivityTool item={item} />
                )}
              </motion.div>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
      {children && <div data-slot="run-activity-answer" className="min-w-0">{children}</div>}
    </div>
  )
}

export { RunActivity }
export type { RunActivityProps, RunActivityItem }
