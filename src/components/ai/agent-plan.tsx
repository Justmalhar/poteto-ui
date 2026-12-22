"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { CheckIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { formatDuration } from "@/components/ai/tool-call"

type AgentPlanStepStatus = "pending" | "running" | "done" | "error"

type AgentPlanStep = {
  label: string
  status: AgentPlanStepStatus
  elapsed?: number
}

function StepGlyph({ status, className }: { status: AgentPlanStepStatus; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <span className={cn("grid size-4 shrink-0 place-items-center", className)}>
      <motion.span
        key={status}
        aria-hidden
        className="grid place-items-center"
        initial={status === "pending" ? false : { scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        // The start state is server HTML, which cannot know the setting, so reduced motion skips the travel instead.
        transition={reduce ? { duration: 0 } : { duration: 0.26, ease: [0.24, 1.34, 0.38, 1] }}
      >
        {status === "pending" && <span className="block size-3.5 rounded-full border-[1.5px] border-rule" />}
        {status === "running" && <Spinner aria-hidden className="size-4" />}
        {status === "done" && <CheckIcon className="size-4 text-ok" strokeWidth={2.5} />}
        {status === "error" && <XIcon className="size-4 text-destructive" strokeWidth={2.5} />}
      </motion.span>
      <span className="sr-only">{status === "running" ? "In progress" : status === "done" ? "Done" : status === "error" ? "Failed" : "Not started"}</span>
    </span>
  )
}

type AgentPlanProps = Omit<React.ComponentProps<"div">, "title"> & {
  steps: AgentPlanStep[]
  title?: React.ReactNode
  stroke?: boolean
}

function AgentPlan({ steps, title = "Plan", stroke = true, className, ...props }: AgentPlanProps) {
  const total = steps.length
  const done = steps.filter((step) => step.status === "done").length
  const activeIndex = steps.findIndex((step) => step.status === "running" || step.status === "error")
  const finished = done === total
  const current = finished ? total : activeIndex >= 0 ? activeIndex + 1 : Math.min(total, done + 1)

  return (
    <div
      data-slot="agent-plan"
      className={cn("flex w-full min-w-0 flex-col gap-3 rounded-lg bg-card p-4", stroke && "shadow-ring", className)}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-2.5">
        <div className="flex min-w-0 items-baseline justify-between gap-3">
          <span className="truncate text-label font-medium text-foreground">{title}</span>
          <span aria-live="polite" className="shrink-0 text-caption font-medium text-muted-foreground tabular-nums">
            {finished ? `${total} of ${total} done` : `Step ${current} of ${total}`}
          </span>
        </div>
        <Progress value={total ? (done / total) * 100 : 0} aria-label={`${done} of ${total} steps done`} />
      </div>
      <ol className="flex flex-col">
        {steps.map((step, index) => (
          <li key={index} data-status={step.status} className="flex h-8 min-w-0 items-center gap-2.5">
            <StepGlyph status={step.status} />
            {/* No color transition: the shimmer text is transparent, so easing out of it blanks the label. */}
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-ui font-medium",
                step.status === "running" && "text-shimmer",
                step.status === "error" && "text-foreground",
                (step.status === "done" || step.status === "pending") && "text-muted-foreground"
              )}
            >
              {step.label}
            </span>
            {step.elapsed !== undefined && step.status !== "pending" && (
              <span className="shrink-0 font-mono text-caption text-muted-foreground tabular-nums">{formatDuration(step.elapsed)}</span>
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

export { AgentPlan, StepGlyph }
export type { AgentPlanProps, AgentPlanStep, AgentPlanStepStatus }
