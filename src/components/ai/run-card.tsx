"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { CircleAlertIcon, CircleCheckIcon, CircleDashedIcon, CirclePauseIcon, CircleStopIcon, CircleXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

type RunStatus = "queued" | "running" | "paused" | "needs-you" | "done" | "failed" | "stopped"

function RunStatusIcon({ status }: { status: RunStatus }) {
  switch (status) {
    case "running":
      return <Spinner aria-hidden role="presentation" className="size-4" />
    case "queued":
      return <CircleDashedIcon aria-hidden className="size-4 text-ink-3" />
    case "paused":
      return <CirclePauseIcon aria-hidden className="size-4 text-warn" />
    case "needs-you":
      return <CircleAlertIcon aria-hidden className="size-4 text-warn" />
    case "done":
      return <CircleCheckIcon aria-hidden className="size-4 text-ok" />
    case "failed":
      return <CircleXIcon aria-hidden className="size-4 text-destructive" />
    case "stopped":
      return <CircleStopIcon aria-hidden className="size-4 text-ink-3" />
  }
}

type RunCardProps = Omit<React.ComponentProps<typeof motion.div>, "children"> & {
  stroke?: boolean
  /** Springs the height when the content changes state. */
  morph?: boolean
  /** Read out when it changes. Leave out anything that ticks. */
  announce?: string
  children?: React.ReactNode
}

function RunCard({ stroke = true, morph = false, announce = "", className, children, ...props }: RunCardProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const viewRef = React.useRef<HTMLDivElement>(null)
  const focused = React.useRef<Element | null>(null)
  const [height, setHeight] = React.useState<number | "auto">("auto")

  React.useEffect(() => {
    const view = viewRef.current
    if (!morph || !view) return
    const observer = new ResizeObserver(() => setHeight(view.offsetHeight))
    observer.observe(view)
    return () => observer.disconnect()
  }, [morph])

  // An action often removes or disables the button that was pressed. Focus stays on the card instead of falling to the body.
  React.useEffect(() => {
    const last = focused.current
    if (!last || document.activeElement !== document.body) return
    if (last.isConnected && !last.matches(":disabled")) return
    focused.current = null
    rootRef.current?.focus({ preventScroll: true })
  })

  return (
    <motion.div
      ref={rootRef}
      role="group"
      tabIndex={-1}
      initial={false}
      animate={morph ? { height } : undefined}
      transition={reduce ? { duration: 0 } : SNAPPY}
      onFocusCapture={(event) => {
        focused.current = event.target
      }}
      className={cn(
        "@container w-full min-w-0 rounded-lg bg-card text-card-foreground outline-none focus-visible:shadow-focus",
        morph && "overflow-clip",
        stroke && "shadow-ring",
        className
      )}
      {...props}
    >
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
      <div ref={viewRef} className="flex min-w-0 flex-col p-2">
        {children}
      </div>
    </motion.div>
  )
}

type RunLineProps = {
  icon: React.ReactNode
  title: React.ReactNode
  detail?: React.ReactNode
  /** Short value at the end, such as a time or a count. */
  meta?: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

function RunCardHead({ icon, title, detail, meta, actions, className }: RunLineProps) {
  return (
    <div data-slot="run-card-head" className={cn("flex min-h-11 min-w-0 items-center gap-3 px-2 py-1.5", className)}>
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span className="flex h-[18px] w-4 shrink-0 items-center justify-center">{icon}</span>
        <div className="min-w-0 flex-1">
          <p className="text-label font-medium wrap-break-word text-foreground">{title}</p>
          {detail && <div className="mt-0.5 text-ui font-normal text-pretty wrap-break-word text-muted-foreground">{detail}</div>}
        </div>
      </div>
      {meta && <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{meta}</span>}
      {actions && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  )
}

function RunRow({ icon, title, detail, meta, actions, className }: RunLineProps) {
  return (
    <div data-slot="run-row" className={cn("flex min-h-11 min-w-0 items-center gap-2 rounded-sm px-2 py-1.5", className)}>
      <div className="flex min-w-0 flex-1 items-start gap-2.5">
        <span className="flex h-[17px] w-4 shrink-0 items-center justify-center">{icon}</span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-ui font-medium text-foreground">{title}</div>
          {detail && <div className="mt-0.5 text-caption font-normal text-pretty wrap-break-word text-muted-foreground">{detail}</div>}
        </div>
      </div>
      {meta && <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{meta}</span>}
      {actions && <div className="-mr-0.5 flex shrink-0 items-center gap-1">{actions}</div>}
    </div>
  )
}

function RunCardFooter({ note, className, children }: { note?: React.ReactNode; className?: string; children?: React.ReactNode }) {
  return (
    <div data-slot="run-card-footer" className={cn("flex min-w-0 flex-wrap items-center justify-end gap-2 px-2 pt-2 pb-2", className)}>
      {note && <p className="min-w-0 basis-full text-caption font-normal text-pretty text-muted-foreground @md:flex-1 @md:basis-0">{note}</p>}
      {children}
    </div>
  )
}

type RunConfirmProps = {
  /** Text of the button that asks first. */
  label: string
  question: string
  confirmLabel: string
  keepLabel: string
  onConfirm: () => void
  note?: React.ReactNode
  variant?: React.ComponentProps<typeof Button>["variant"]
  /** The other footer actions. They step aside while the question is open. */
  children?: React.ReactNode
}

// A footer whose first action asks before it acts, in the place where it was pressed.
function RunConfirm({ label, question, confirmLabel, keepLabel, onConfirm, note, variant = "ghost", children }: RunConfirmProps) {
  const [asking, setAsking] = React.useState(false)
  const trigger = React.useRef<HTMLButtonElement>(null)
  const keep = React.useRef<HTMLButtonElement>(null)
  const moved = React.useRef(false)

  React.useEffect(() => {
    if (!moved.current) return
    moved.current = false
    ;(asking ? keep : trigger).current?.focus({ preventScroll: true })
  }, [asking])

  const ask = (next: boolean) => {
    moved.current = true
    setAsking(next)
  }

  if (!asking) {
    return (
      <RunCardFooter note={note}>
        <Button ref={trigger} variant={variant} size="sm" onClick={() => ask(true)}>
          {label}
        </Button>
        {children}
      </RunCardFooter>
    )
  }
  return (
    <div
      role="group"
      aria-label={question}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return
        event.preventDefault()
        event.stopPropagation()
        ask(false)
      }}
    >
      <RunCardFooter note={<span className="text-foreground">{question}</span>}>
        <Button ref={keep} variant="secondary" size="sm" onClick={() => ask(false)}>
          {keepLabel}
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => {
            ask(false)
            onConfirm()
          }}
        >
          {confirmLabel}
        </Button>
      </RunCardFooter>
    </div>
  )
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

export { RunCard, RunCardHead, RunCardFooter, RunConfirm, RunRow, RunStatusIcon, count, SNAPPY }
export type { RunCardProps, RunStatus }
