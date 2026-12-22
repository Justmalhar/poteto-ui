"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { BellIcon, BellRingIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { StatusIcon, type Status } from "@/components/ui/status-icon"
import { Toggle } from "@/components/ui/toggle"
import { RunCard, RunCardFooter, RunCardHead, RunConfirm, count, type RunCardProps } from "@/components/ai/run-card"

type BackgroundRunState =
  /** ahead is how many runs go first. */
  | { type: "queued"; ahead?: number }
  /** remaining is a low and a high guess in minutes. Leave it out when there is no honest guess. */
  | { type: "running"; step: string; done: number; total: number; elapsed: string; remaining?: [number, number] }
  | { type: "needs-you"; question: string; done: number; total: number; waiting?: string }
  /** away marks a result that arrived while nobody was looking. */
  | { type: "finished"; summary: string; at: string; took: string; away?: boolean; collected?: boolean }
  | { type: "failed"; reason: string; done: number; total: number }
  | { type: "cancelled"; done: number; total: number }

type BackgroundRunProps = Omit<RunCardProps, "morph" | "announce" | "title"> & {
  title: string
  state: BackgroundRunState
  notify?: boolean
  /** Shows the bell while the run is queued or working. */
  onNotifyChange?: (notify: boolean) => void
  onOpen?: () => void
  onCancel?: () => void
  onAnswer?: () => void
  onRetry?: () => void
  /** Bring the finished result into the chat. */
  onCollect?: () => void
  collectLabel?: string
  /** The result, shown once the run has finished. Rows such as RunRow line up with the head. */
  children?: React.ReactNode
}

const ICON: Record<BackgroundRunState["type"], Status> = {
  queued: "queued",
  running: "running",
  "needs-you": "waiting",
  finished: "done",
  failed: "failed",
  cancelled: "cancelled",
}

function minutes([low, high]: [number, number]) {
  if (high < 1) return "Less than a minute left"
  const span = low === high ? `${high}` : `${low} to ${high}`
  return `About ${span} min left`
}

function detailOf(state: BackgroundRunState) {
  switch (state.type) {
    case "queued":
      return state.ahead ? `Starts after ${count(state.ahead, "other run")}` : "Starts in a moment"
    case "running":
      return state.step
    case "needs-you":
      return <span className="text-foreground">{state.question}</span>
    case "finished":
      return state.summary
    case "failed":
      return state.reason
    case "cancelled":
      return `Cancelled after ${state.done} of ${count(state.total, "step")}. Finished steps are kept.`
  }
}

function announceOf(title: string, state: BackgroundRunState) {
  switch (state.type) {
    case "needs-you":
      return `${title} needs you. ${state.question}`
    case "finished":
      return `${title} is finished`
    case "failed":
      return `${title} failed. ${state.reason}`
    case "cancelled":
      return `${title} was cancelled`
    default:
      return ""
  }
}

// One block per step. Steps are countable, so the bar never claims a percentage nobody measured.
function Steps({ done, total, active, tone }: { done: number; total: number; active: boolean; tone?: "failed" }) {
  return (
    <div role="img" aria-label={`${done} of ${count(total, "step")} done`} className="flex h-1.5 gap-0.5 overflow-hidden rounded-full">
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-full flex-1 transition-colors duration-[420ms] motion-reduce:transition-none",
            index < done ? "bg-foreground" : index > done ? "bg-track" : tone === "failed" ? "bg-destructive" : active ? "bg-ink-36 motion-safe:animate-pulse" : "bg-track"
          )}
        />
      ))}
    </div>
  )
}

function BackgroundRun({
  title,
  state,
  notify = false,
  onNotifyChange,
  onOpen,
  onCancel,
  onAnswer,
  onRetry,
  onCollect,
  collectLabel = "Add to chat",
  className,
  children,
  ...props
}: BackgroundRunProps) {
  const reduce = useReducedMotion()
  const { type } = state
  const waiting = type === "queued" || type === "running"
  const steps = type === "running" || type === "needs-you" || type === "failed" ? state : null

  const open = onOpen && (
    <Button variant={waiting ? "secondary" : "ghost"} size="sm" onClick={onOpen}>
      Open run
    </Button>
  )
  const bell = waiting && onNotifyChange && (
    <Toggle size="sm" pressed={notify} onPressedChange={onNotifyChange} aria-label="Notify me when it is done" className="gap-1.5">
      {notify ? <BellRingIcon aria-hidden /> : <BellIcon aria-hidden />}
      <span className="hidden @sm:inline">Notify me</span>
    </Toggle>
  )

  return (
    <RunCard data-slot="background-run" data-state={type} aria-label={title} morph announce={announceOf(title, state)} className={className} {...props}>
      <RunCardHead
        icon={<StatusIcon aria-hidden status={ICON[type]} />}
        title={title}
        detail={detailOf(state)}
      />
      {steps && (
        <div className="flex flex-col gap-2 px-2 pt-1 pb-1.5 pl-8.5">
          <Steps done={steps.done} total={steps.total} active={type === "running"} tone={type === "failed" ? "failed" : undefined} />
          <div className="flex flex-wrap justify-between gap-x-3 text-caption text-muted-foreground tabular-nums">
            <span>
              {type === "failed" ? `Stopped at step ${steps.done + 1} of ${steps.total}` : `${steps.done} of ${steps.total} done`}
              {type === "running" && state.type === "running" && `, ${state.elapsed}`}
            </span>
            {state.type === "running" && state.remaining && <span>{minutes(state.remaining)}</span>}
            {state.type === "needs-you" && state.waiting && <span>Waiting {state.waiting}</span>}
          </div>
        </div>
      )}
      <AnimatePresence initial={false} mode="popLayout">
        {type === "finished" && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: reduce ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
      {waiting &&
        (onCancel ? (
          <RunConfirm
            label="Cancel"
            question="Cancel this run? Finished steps are kept."
            keepLabel="Keep going"
            confirmLabel="Cancel run"
            onConfirm={onCancel}
          >
            {bell}
            {open}
          </RunConfirm>
        ) : (
          (bell || open) && (
            <RunCardFooter>
              {bell}
              {open}
            </RunCardFooter>
          )
        ))}
      {type === "needs-you" && (
        <RunCardFooter note={state.waiting ? "Paused until you answer" : undefined}>
          {open}
          {onAnswer && (
            <Button size="sm" onClick={onAnswer}>
              Answer
            </Button>
          )}
        </RunCardFooter>
      )}
      {type === "finished" && (
        <RunCardFooter
          note={
            <span className="tabular-nums">
              Finished {state.at}
              {state.away && " while you were away"}, took {state.took}
            </span>
          }
        >
          {open}
          {onCollect && (
            <Button size="sm" variant={state.collected ? "secondary" : "default"} disabled={state.collected} onClick={onCollect}>
              {state.collected ? "In the chat" : collectLabel}
            </Button>
          )}
        </RunCardFooter>
      )}
      {(type === "failed" || type === "cancelled") && (open || onRetry) && (
        <RunCardFooter>
          {open}
          {onRetry && (
            <Button size="sm" onClick={onRetry}>
              <RotateCcwIcon data-icon="inline-start" aria-hidden />
              {type === "failed" ? `Retry step ${state.done + 1}` : "Start again"}
            </Button>
          )}
        </RunCardFooter>
      )}
    </RunCard>
  )
}

export { BackgroundRun }
export type { BackgroundRunProps, BackgroundRunState }
