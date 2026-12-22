"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronDownIcon, CircleCheckBigIcon, CircleIcon, ClockIcon, MinimizeIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { StatusIcon } from "@/components/ui/status-icon"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type SetupStep = {
  id: string
  title: string
  /** Where the step stands, from your own check. Pressing its button never changes this by itself. */
  status: "todo" | "checking" | "done" | "waiting" | "failed" | "skipped"
  /** Why it matters or what to do, in a sentence. */
  detail?: React.ReactNode
  /** Label of its button, such as "Connect Slack". */
  action?: string
  /** What the check found, such as "214 pages read". Shown once it is done, or while it is checking. */
  proof?: string
  /** Why the check failed and how to fix it. */
  reason?: string
  /** Who it waits for, such as "Dana Whitfield". */
  waitingFor?: string
  /** Counts toward the time left. */
  minutes?: number
  optional?: boolean
  /** Anything the step needs in place, such as a field. */
  children?: React.ReactNode
}

type SetupChecklistProps = Omit<DashboardPanelProps, "title" | "children" | "action"> & {
  title?: string
  steps: SetupStep[]
  /** Starts the work or the check of a step. Move its status when your backend answers. */
  onAction?: (id: string) => void
  /** Adds Send a reminder to steps that wait for someone. */
  onRemind?: (id: string) => void
  /** Adds Skip to optional steps. */
  onSkip?: (id: string) => void
  /** Folded down to a small pill. */
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
  /** Said once every required step is done. */
  finishedTitle?: string
  finishedDetail?: React.ReactNode
  /** Called after the list has left the page. Stop rendering it from then on. */
  onLeave?: () => void
}

const settled = (step: SetupStep) => step.status === "done" || step.status === "skipped"
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`

function StepIcon({ step }: { step: SetupStep }) {
  const className = "mt-px size-4 shrink-0"
  if (step.status === "waiting") return <ClockIcon aria-hidden className={cn(className, "text-warn")} />
  if (step.status === "todo") return <CircleIcon aria-hidden className={cn(className, "text-ink-36")} />
  return <StatusIcon aria-hidden status={step.status === "checking" ? "running" : step.status} className={className} />
}

function Ring({ share }: { share: number }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="none" strokeWidth={2} className="size-4 -rotate-90">
      <circle cx="8" cy="8" r="7" className="stroke-rule" />
      <circle cx="8" cy="8" r="7" pathLength={100} strokeDasharray={`${share * 100} 100`} strokeLinecap="round" className={cn("stroke-foreground transition-[stroke-dasharray] duration-[420ms] ease-out-soft motion-reduce:transition-none", !share && "opacity-0")} />
    </svg>
  )
}

function SetupChecklist({
  title = "Set up your first agent",
  steps,
  onAction,
  onRemind,
  onSkip,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  finishedTitle = "Your agent is ready",
  finishedDetail = "Every check passed.",
  onLeave,
  className,
  ...props
}: SetupChecklistProps) {
  const reduce = useReducedMotion()
  const [collapsedState, setCollapsedState] = React.useState(defaultCollapsed)
  const collapsed = collapsedProp ?? collapsedState
  const [picked, setPicked] = React.useState<string | null | undefined>(undefined)
  const [leaving, setLeaving] = React.useState(false)
  const moved = React.useRef(false)
  const body = React.useRef<HTMLDivElement>(null)

  const required = steps.filter((step) => !step.optional)
  const done = required.filter((step) => step.status === "done").length
  const finished = done === required.length
  const allSettled = steps.every(settled)
  const failed = steps.filter((step) => step.status === "failed").length
  const minutes = required.reduce((sum, step) => sum + (settled(step) || step.status === "waiting" ? 0 : (step.minutes ?? 0)), 0)
  // The next thing someone can do opens by itself. A picked step stays open until it is done.
  const next = steps.find((step) => step.status === "failed" || step.status === "todo" || step.status === "checking") ?? steps.find((step) => step.status === "waiting")
  const pickedStep = steps.find((step) => step.id === picked)
  const openId = picked === null ? null : pickedStep && !settled(pickedStep) ? pickedStep.id : next?.id

  const setCollapsed = (value: boolean) => {
    moved.current = true
    setCollapsedState(value)
    onCollapsedChange?.(value)
  }
  const focusOnce = (element: HTMLElement | null) => {
    if (!element || !moved.current) return
    moved.current = false
    element.focus({ preventScroll: true })
  }
  const act = (run: () => void) => {
    body.current?.focus({ preventScroll: true })
    run()
  }
  const summary = finished ? "All required steps are done" : `${done} of ${required.length} done${minutes ? `, about ${plural(minutes, "minute")} left` : ""}`
  // The pill grows out of the button that folds the list, in the top right corner.
  const fold = {
    initial: { opacity: 0, scale: 0.96 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.96, transition: { duration: reduce ? 0 : 0.16 } },
    transition: reduce ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
  }

  return (
    <div data-slot="setup-checklist" className={cn("@container flex w-full min-w-0 justify-end", className)}>
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => leaving && onLeave?.()}>
        {leaving ? null : collapsed ? (
          <motion.button
            key="pill"
            ref={focusOnce}
            type="button"
            {...fold}
            onClick={() => setCollapsed(false)}
            className="flex h-9 max-w-full min-w-0 origin-top-right items-center gap-2 rounded-full bg-card pr-3.5 pl-2.5 text-ui font-medium text-card-foreground shadow-ring outline-none transition-colors duration-[160ms] hover:bg-wash focus-visible:shadow-focus motion-reduce:transition-none pointer-coarse:h-11"
          >
            {finished ? <CircleCheckBigIcon aria-hidden className="size-4 shrink-0 text-ok" /> : failed ? <StatusIcon aria-hidden status="failed" /> : <Ring share={done / Math.max(required.length, 1)} />}
            <span className="truncate">{finished ? "Setup is done" : failed ? "Setup needs a look" : "Finish setup"}</span>
            <span className="shrink-0 text-muted-foreground tabular-nums">{done} of {required.length}</span>
          </motion.button>
        ) : (
          <motion.div key="list" {...fold} className="w-full min-w-0 origin-top-right">
            <DashboardPanel
              title={title}
              description={<span className="tabular-nums">{summary}</span>}
              action={
                <Button ref={focusOnce} size="icon-sm" variant="ghost" aria-label="Fold setup away" onClick={() => setCollapsed(true)}>
                  <MinimizeIcon aria-hidden />
                </Button>
              }
              {...props}
            >
              <div aria-hidden className="flex gap-0.5 overflow-hidden rounded-full">
                {required.map((step) => (
                  <span key={step.id} className={cn("h-1 flex-1 transition-colors duration-[260ms] motion-reduce:transition-none", step.status === "done" ? "bg-primary" : step.status === "failed" ? "bg-destructive" : "bg-track")} />
                ))}
              </div>
              <div ref={body} tabIndex={-1} className="flex flex-col gap-1 outline-none">
                {finished && (
                  <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-md bg-[color-mix(in_srgb,var(--pt-ok)_10%,var(--card))] p-4">
                    <CircleCheckBigIcon aria-hidden className="size-5 shrink-0 text-ok" />
                    <div role="status" className="min-w-0 flex-1 basis-48">
                      <p className="text-label font-medium">{finishedTitle}</p>
                      <p className="mt-0.5 text-ui font-normal text-pretty">{finishedDetail}</p>
                    </div>
                    {onLeave && (
                      <Button size="sm" variant={allSettled ? "default" : "outline"} className={cn(!allSettled && "shadow-none")} onClick={() => setLeaving(true)}>
                        {allSettled ? "Close setup" : "Close without the rest"}
                      </Button>
                    )}
                  </div>
                )}
                <ol className="-mx-2 flex flex-col gap-0.5">
                  {steps.map((step) => (
                    <Step
                      key={step.id}
                      step={step}
                      open={step.id === openId && !settled(step)}
                      onOpenChange={(open) => setPicked(open ? step.id : null)}
                      onAction={onAction && (() => act(() => { setPicked(step.id); onAction(step.id) }))}
                      onRemind={onRemind && (() => act(() => onRemind(step.id)))}
                      onSkip={onSkip && (() => act(() => { setPicked(undefined); onSkip(step.id) }))}
                    />
                  ))}
                </ol>
              </div>
            </DashboardPanel>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const WORD: Record<SetupStep["status"], string> = { todo: "Not started", checking: "Checking", done: "Done", waiting: "Waiting", failed: "Did not work", skipped: "Skipped" }

function Step({ step, open, onOpenChange, onAction, onRemind, onSkip }: { step: SetupStep; open: boolean; onOpenChange: (open: boolean) => void; onAction?: () => void; onRemind?: () => void; onSkip?: () => void }) {
  const panel = React.useId()
  const quiet = settled(step)
  const side = step.status === "todo" ? (step.minutes ? `${step.minutes} min` : "") : step.status === "waiting" && step.waitingFor ? `Waiting for ${step.waitingFor}` : step.status === "done" ? (step.proof ?? WORD.done) : WORD[step.status]
  const head = (
    <>
      <StepIcon step={step} />
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className={cn("min-w-0 text-label font-medium text-pretty", step.status === "skipped" && "text-muted-foreground")}>
          {step.title}
          <span className="sr-only">, {WORD[step.status]}</span>
        </span>
        {step.optional && step.status !== "done" && <Badge variant="secondary" className="h-[18px] px-1.5">Optional</Badge>}
      </span>
      <span aria-hidden={side === WORD[step.status] || undefined} className={cn("max-w-[45%] min-w-0 text-right text-caption/[18px] text-pretty tabular-nums", step.status === "failed" ? "text-destructive-ink" : "text-muted-foreground")}>{side}</span>
    </>
  )
  if (quiet) return <li className="flex items-start gap-2.5 px-2 py-2">{head}</li>
  return (
    <li className={cn("rounded-md transition-colors duration-[260ms] motion-reduce:transition-none", open && "bg-wash-faint")}>
      <button type="button" aria-expanded={open} aria-controls={open ? panel : undefined} onClick={() => onOpenChange(!open)} className="group/step flex w-full items-start gap-2.5 rounded-md px-2 py-2 text-left outline-none hover:bg-wash focus-visible:shadow-focus aria-expanded:hover:bg-transparent pointer-coarse:min-h-11">
        {head}
        <ChevronDownIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft group-aria-expanded/step:rotate-180 motion-reduce:transition-none" />
      </button>
      <Collapsible open={open}>
        <CollapsibleContent id={panel}>
          <div className="flex flex-col gap-3 pr-3 pb-3.5 pl-8.5">
            {step.status === "failed" && step.reason ? (
              <p role="alert" className="text-ui font-normal text-pretty">{step.reason}</p>
            ) : (
              step.detail && <div className="text-ui font-normal text-pretty text-ink-3">{step.detail}</div>
            )}
            {step.children}
            {step.status === "checking" ? (
              <p role="status" className="text-ui font-medium tabular-nums">{step.proof ?? "Checking that it works"}</p>
            ) : (
              <div className="flex flex-wrap gap-1.5 empty:hidden">
                {onAction && step.action && (
                  <Button size="sm" variant={step.status === "waiting" ? "secondary" : "default"} onClick={onAction}>
                    {step.status === "failed" && <RotateCcwIcon aria-hidden data-icon="inline-start" />}
                    {step.action}
                  </Button>
                )}
                {onRemind && step.status === "waiting" && <Button size="sm" variant="secondary" onClick={onRemind}>Send a reminder</Button>}
                {onSkip && step.optional && <Button size="sm" variant="ghost" onClick={onSkip}>Skip</Button>}
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

export { SetupChecklist }
export type { SetupChecklistProps, SetupStep }
