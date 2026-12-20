"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { ArrowRightIcon, CheckIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { ToolCallCode, ToolCallHead, ToolStatus } from "@/components/ai/tool-call"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const
const THUMB = 32
const INSET = 4

type SlideToConfirmProps = {
  label?: string
  confirmedLabel?: string
  confirmed?: boolean
  onConfirm?: () => void
  disabled?: boolean
  className?: string
}

function SlideToConfirm({
  label = "Slide to run",
  confirmedLabel = "Approved",
  confirmed = false,
  onConfirm,
  disabled = false,
  className,
}: SlideToConfirmProps) {
  const reduce = useReducedMotion()
  const trackRef = React.useRef<HTMLDivElement>(null)
  const [max, setMax] = React.useState(0)
  const maxRef = React.useRef(0)
  const x = useMotionValue(0)
  const fill = useTransform(x, (v) => v + THUMB)
  // Reads the ref so the fade tracks the measured width, not the width at first render.
  const labelOpacity = useTransform(x, (v) => 1 - Math.min(1, v / Math.max(1, maxRef.current * 0.6)))

  React.useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const measure = () => {
      maxRef.current = Math.max(0, track.clientWidth - THUMB - INSET * 2)
      setMax(maxRef.current)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    if (confirmed) x.set(max)
  }, [confirmed, max, x])

  const settle = (to: number) => animate(x, to, reduce ? { duration: 0 } : SNAPPY)

  const confirm = () => {
    if (confirmed || disabled) return
    settle(max)
    onConfirm?.()
  }

  return (
    <div
      ref={trackRef}
      data-slot="slide-to-confirm"
      data-confirmed={confirmed || undefined}
      className={cn("relative h-10 w-full min-w-0 overflow-hidden rounded-full bg-wash p-1", disabled && "opacity-50", className)}
    >
      <motion.span aria-hidden className="absolute inset-y-1 left-1 rounded-full bg-wash-on" style={{ width: fill }} />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 grid place-items-center pl-8 text-ui font-medium text-muted-foreground select-none"
        style={{ opacity: confirmed ? 1 : labelOpacity }}
      >
        {confirmed ? confirmedLabel : label}
      </motion.span>
      <motion.button
        type="button"
        aria-label={confirmed ? confirmedLabel : `${label}. Press Enter to confirm.`}
        disabled={disabled || confirmed}
        drag={disabled || confirmed ? false : "x"}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0}
        dragMomentum={false}
        onDragEnd={() => (x.get() >= max * 0.9 ? confirm() : settle(0))}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault()
            event.stopPropagation()
            confirm()
          }
        }}
        style={{ x }}
        className="relative grid size-8 cursor-grab touch-none place-items-center rounded-full bg-primary text-primary-foreground outline-none focus-visible:shadow-focus active:cursor-grabbing disabled:cursor-default"
      >
        {confirmed ? <CheckIcon className="size-4" strokeWidth={2.5} /> : <ArrowRightIcon className="size-4" />}
      </motion.button>
    </div>
  )
}

type ToolApprovalDecision = "approved" | "denied"

type ToolApprovalProps = Omit<React.ComponentProps<"div">, "title"> & {
  name: string
  command: string
  icon?: React.ReactNode
  description?: React.ReactNode
  variant?: "buttons" | "slide"
  approveLabel?: string
  denyLabel?: string
  onApprove?: () => void
  onDeny?: () => void
  stroke?: boolean
}

function ToolApproval({
  name,
  command,
  icon,
  description,
  variant = "buttons",
  approveLabel = "Run",
  denyLabel = "Deny",
  onApprove,
  onDeny,
  stroke = true,
  autoFocus,
  className,
  onKeyDown,
  ...props
}: ToolApprovalProps) {
  const [decision, setDecision] = React.useState<ToolApprovalDecision | null>(null)
  const rootRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (autoFocus) rootRef.current?.focus()
  }, [autoFocus])

  // The pressed button unmounts once decided; keep focus on the card instead of dropping it to the body.
  const holdFocus = () => {
    if (rootRef.current?.contains(document.activeElement)) rootRef.current.focus()
  }
  const approve = () => {
    if (decision) return
    setDecision("approved")
    holdFocus()
    onApprove?.()
  }
  const deny = () => {
    if (decision) return
    setDecision("denied")
    holdFocus()
    onDeny?.()
  }

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={`Approve ${name}`}
      tabIndex={0}
      data-slot="tool-approval"
      data-decision={decision ?? "pending"}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || decision) return
        // A focused button handles its own Enter, so Enter on Deny never approves.
        if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) {
          event.preventDefault()
          approve()
        }
        if (event.key === "Escape") {
          event.preventDefault()
          deny()
        }
      }}
      className={cn(
        "flex w-full min-w-0 flex-col gap-3 rounded-lg bg-card p-4 outline-none focus-visible:shadow-focus",
        stroke && "shadow-ring",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3">
        <ToolCallHead icon={icon} name={name} description={description}>
          {decision === "denied" ? (
            <span aria-live="polite" className="inline-flex shrink-0 items-center gap-1.5 text-caption font-medium text-muted-foreground">
              <XIcon aria-hidden className="size-3.5 text-destructive" strokeWidth={2.5} />
              Denied
            </span>
          ) : (
            <ToolStatus status={decision === "approved" ? "running" : "awaiting-approval"} />
          )}
        </ToolCallHead>
      </div>
      {/* Wrapped, never scrolled: the whole command is in view before anyone approves it. */}
      <ToolCallCode label="Command" value={command} wrap />
      {decision === null && variant === "buttons" && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" size="sm" aria-keyshortcuts="Escape" onClick={deny}>
            {denyLabel}
            <Kbd className="h-4 bg-card px-1">Esc</Kbd>
          </Button>
          <Button size="sm" aria-keyshortcuts="Enter" onClick={approve}>
            {approveLabel}
            <Kbd className="h-4 bg-primary-foreground/15 px-1 text-primary-foreground">Enter</Kbd>
          </Button>
        </div>
      )}
      {variant === "slide" && decision !== "denied" && (
        <div className="flex min-w-0 items-center gap-2">
          <SlideToConfirm
            label={`Slide to ${approveLabel.toLowerCase()}`}
            confirmed={decision === "approved"}
            onConfirm={approve}
          />
          {decision === null && (
            <Button variant="ghost" size="sm" onClick={deny} className="shrink-0">
              {denyLabel}
            </Button>
          )}
        </div>
      )}
      {decision === "denied" && (
        <p className="text-ui font-medium text-muted-foreground">Not run. The agent will continue without it.</p>
      )}
    </div>
  )
}

export { ToolApproval, SlideToConfirm }
export type { ToolApprovalProps, ToolApprovalDecision, SlideToConfirmProps }
