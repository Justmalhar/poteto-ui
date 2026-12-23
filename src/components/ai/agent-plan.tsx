"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { CheckIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { StatusIcon } from "@/components/ui/status-icon"
import { formatDuration } from "@/components/ai/tool-call"

type AgentPlanStepStatus = "pending" | "running" | "blocked" | "skipped" | "done" | "error"

type AgentPlanStep = {
  label: string
  status: AgentPlanStepStatus
  elapsed?: number
  /** Why the step is blocked, was skipped or failed, in one sentence. */
  reason?: string
  /** What gets a blocked step moving, such as a button. */
  action?: React.ReactNode
  /** The agent added this step during the run. It is marked, and counted in the header. */
  added?: boolean
}

const STATUS_WORD: Record<AgentPlanStepStatus, string> = {
  pending: "Not started",
  running: "In progress",
  blocked: "Blocked",
  skipped: "Skipped",
  done: "Done",
  error: "Failed",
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
        {status === "blocked" && <StatusIcon aria-hidden status="waiting" />}
        {status === "skipped" && <StatusIcon aria-hidden status="skipped" />}
        {status === "done" && <CheckIcon className="size-4 text-ok" strokeWidth={2.5} />}
        {status === "error" && <XIcon className="size-4 text-destructive" strokeWidth={2.5} />}
      </motion.span>
      <span className="sr-only">{STATUS_WORD[status]}</span>
    </span>
  )
}

function AgentPlanDetailRow({ step }: { step: AgentPlanStep }) {
  const strong = step.status === "error" || step.status === "blocked"
  return (
    <li
      data-status={step.status}
      data-added={step.added || undefined}
      className="flex min-h-8 min-w-0 items-start gap-2.5 py-1.5 animate-in fade-in-0 slide-in-from-top-1 duration-[220ms] ease-out-soft motion-reduce:animate-none"
    >
      <StepGlyph status={step.status} className="mt-0.5" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex min-h-5 min-w-0 items-center gap-2">
          <span className={cn("min-w-0 truncate text-ui font-medium", step.status === "running" ? "text-shimmer" : strong ? "text-foreground" : "text-muted-foreground")}>
            {step.label}
          </span>
          {step.added && (
            <Badge variant="secondary" className="h-4.5 px-1.5">
              Added
            </Badge>
          )}
        </div>
        {step.reason && <p className="text-caption font-normal text-pretty wrap-break-word text-muted-foreground">{step.reason}</p>}
        {step.action && <div className="flex flex-wrap gap-1.5 pt-1.5 pb-1">{step.action}</div>}
      </div>
      {step.elapsed !== undefined && step.status !== "pending" && (
        <span className="shrink-0 font-mono text-caption/5 text-muted-foreground tabular-nums">{formatDuration(step.elapsed)}</span>
      )}
    </li>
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
  const skipped = steps.filter((step) => step.status === "skipped").length
  const added = steps.filter((step) => step.added).length
  // A skipped step will not run, so the plan can finish without it.
  const settled = done + skipped
  const activeIndex = steps.findIndex((step) => step.status === "running" || step.status === "error" || step.status === "blocked")
  const finished = settled === total
  const current = finished ? total : activeIndex >= 0 ? activeIndex + 1 : Math.min(total, settled + 1)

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
            {finished ? `${done} of ${total} done` : `Step ${current} of ${total}`}
            {finished && skipped > 0 && `, ${skipped} skipped`}
            {added > 0 && `, ${added} added`}
          </span>
        </div>
        <Progress value={total ? (settled / total) * 100 : 0} aria-label={`${done} of ${total} steps done${skipped ? `, ${skipped} skipped` : ""}`} />
      </div>
      <ol className="flex flex-col">
        {steps.map((step, index) => step.reason || step.action || step.added ? <AgentPlanDetailRow key={index} step={step} /> : (
          <li key={index} data-status={step.status} className="flex h-8 min-w-0 items-center gap-2.5">
            <StepGlyph status={step.status} />
            {/* No color transition: the shimmer text is transparent, so easing out of it blanks the label. */}
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-ui font-medium",
                step.status === "running" && "text-shimmer",
                (step.status === "error" || step.status === "blocked") && "text-foreground",
                (step.status === "done" || step.status === "pending" || step.status === "skipped") && "text-muted-foreground"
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
