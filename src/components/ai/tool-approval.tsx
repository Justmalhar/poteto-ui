"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react"
import { ArrowRightIcon, CheckIcon, TimerOffIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { ToolCallCode, ToolCallHead, ToolStatus } from "@/components/ai/tool-call"
import {
  ToolApprovalCalls,
  ToolApprovalField,
  ToolApprovalReason,
  type ToolApprovalArgument,
  type ToolApprovalCall,
  type ToolApprovalValues,
} from "@/components/ai/tool-approval-parts"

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
        onDragEnd={() => (max > 0 && x.get() >= max * 0.9 ? confirm() : settle(0))}
        onClick={(event) => {
          if (event.detail === 0) confirm()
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

/** What was on screen when the person approved. Run this, and not the call the agent first sent. */
type ToolApprovalGrant = {
  /** Every argument by id, with the edits in place. */
  values: ToolApprovalValues
  /** Ids of the arguments the person changed. Tell the agent about them. */
  edited: string[]
  /** Ids of the calls that may run, in order. The rest were left out. */
  calls: string[]
}

type ToolApprovalProps = Omit<React.ComponentProps<"div">, "title"> & {
  name: string
  /** The exact command or payload. With editable arguments, pass a function so the command follows the edits. */
  command?: string | ((values: ToolApprovalValues) => string)
  /** Arguments the person can change before approving. */
  arguments?: ToolApprovalArgument[]
  /** Several calls under one approval. Each can be left out. */
  calls?: ToolApprovalCall[]
  /** Asks why after Deny, with these as one press answers. */
  denyReasons?: string[]
  /** Seconds left to decide. At 0 the request has expired and can no longer be approved. */
  secondsLeft?: number
  /** Adds an Ask again button once expired. */
  onAskAgain?: () => void
  icon?: React.ReactNode
  description?: React.ReactNode
  variant?: "buttons" | "slide"
  approveLabel?: string
  denyLabel?: string
  /** Gets the grant when the card has arguments or calls. */
  onApprove?: (grant: ToolApprovalGrant) => void
  /** Gets the reason when denyReasons is set and the person gave one. */
  onDeny?: (reason?: string) => void
  stroke?: boolean
}

const NO_ARGUMENTS: ToolApprovalArgument[] = []
const NO_CALLS: ToolApprovalCall[] = []

function formatLeft(seconds: number) {
  const whole = Math.ceil(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`
}

function ToolApproval({
  name,
  command,
  arguments: args = NO_ARGUMENTS,
  calls = NO_CALLS,
  denyReasons,
  secondsLeft,
  onAskAgain,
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
  const [reason, setReason] = React.useState<string>()
  const [asking, setAsking] = React.useState(false)
  const [drafts, setDrafts] = React.useState<ToolApprovalValues>({})
  const [leftOut, setLeftOut] = React.useState<string[]>([])
  const rootRef = React.useRef<HTMLDivElement>(null)
  const hadFocus = React.useRef(false)
  const id = React.useId()

  const values = Object.fromEntries(args.map((argument) => [argument.id, argument.readOnly ? argument.value : (drafts[argument.id] ?? argument.value)]))
  const edited = args.filter((argument) => values[argument.id] !== argument.value)
  const blank = edited.some((argument) => !values[argument.id].trim())
  const allowed = calls.filter((call) => !leftOut.includes(call.id))
  const expired = decision === null && secondsLeft !== undefined && secondsLeft <= 0
  const blocked = expired || blank || (calls.length > 0 && allowed.length === 0)
  const shownCommand = typeof command === "function" ? command(values) : command
  // The button says what this press will run, so an edit or a call left out is never approved unseen.
  const runLabel =
    (calls.length > 0 ? `${approveLabel} ${allowed.length === calls.length ? `all ${calls.length}` : `${allowed.length} of ${calls.length}`}` : approveLabel) +
    (edited.length > 0 ? " with your changes" : "")

  React.useEffect(() => {
    if (autoFocus) rootRef.current?.focus()
  }, [autoFocus])

  // The pressed button unmounts once decided; keep focus on the card instead of dropping it to the body.
  const holdFocus = () => {
    if (rootRef.current?.contains(document.activeElement)) rootRef.current.focus()
  }
  // The controls also leave when time runs out, which no press here announces.
  React.useEffect(() => {
    if (expired && document.activeElement === document.body && hadFocus.current) rootRef.current?.focus()
  }, [expired])
  const approve = () => {
    if (decision || blocked) return
    setDecision("approved")
    holdFocus()
    // A plain card keeps calling back with no arguments, as it did before grants existed.
    const grant: ToolApprovalGrant[] =
      args.length > 0 || calls.length > 0 ? [{ values, edited: edited.map((argument) => argument.id), calls: allowed.map((call) => call.id) }] : []
    onApprove?.(...(grant as [ToolApprovalGrant]))
  }
  const deny = (why?: string) => {
    if (decision || expired) return
    setDecision("denied")
    setReason(why)
    setAsking(false)
    holdFocus()
    onDeny?.(why)
  }
  const askWhy = () => (denyReasons && !asking ? setAsking(true) : deny())
  const stopAsking = () => {
    setAsking(false)
    rootRef.current?.focus()
  }

  const timeLeft = secondsLeft !== undefined && (
    <span className="basis-full text-caption text-muted-foreground @sm:me-auto @sm:basis-auto">
      Expires in <span className={cn("tabular-nums", secondsLeft <= 10 && "text-foreground")}>{formatLeft(secondsLeft)}</span>
    </span>
  )

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={`Approve ${name}`}
      tabIndex={0}
      data-slot="tool-approval"
      data-decision={decision ?? (expired ? "expired" : "pending")}
      onFocus={() => {
        hadFocus.current = true
      }}
      onBlur={(event) => {
        // A control that is removed blurs with no next target. Only a move to something else counts as leaving.
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) hadFocus.current = false
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || decision || expired) return
        if (event.key === "Enter" && event.target === event.currentTarget && !asking) {
          event.preventDefault()
          approve()
        }
        if (event.key === "Escape") {
          event.preventDefault()
          // From the reasons, Escape goes one step back. It must not deny and drop what was typed.
          if (asking) stopAsking()
          else askWhy()
        }
      }}
      className={cn(
        (args.length > 0 || calls.length > 0 || secondsLeft !== undefined) && "@container",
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
          ) : expired ? (
            <span aria-live="polite" className="inline-flex shrink-0 items-center gap-1.5 text-caption font-medium text-muted-foreground">
              <TimerOffIcon aria-hidden className="size-3.5" />
              Expired
            </span>
          ) : (
            <ToolStatus status={decision === "approved" ? "running" : "awaiting-approval"} />
          )}
        </ToolCallHead>
      </div>
      {/* Wrapped, never scrolled: the whole command is in view before anyone approves it. */}
      {calls.length > 0 && (
        <ToolApprovalCalls
          calls={calls}
          picked={(callId) => !leftOut.includes(callId)}
          locked={decision !== null || expired}
          onPick={(callId, on) => setLeftOut((all) => (on ? all.filter((other) => other !== callId) : [...all, callId]))}
        />
      )}
      {args.length > 0 && (
        <div className="flex flex-col gap-2">
          {args.map((argument) => (
            <ToolApprovalField
              key={argument.id}
              id={`${id}-${argument.id}`}
              argument={argument}
              value={values[argument.id]}
              locked={decision !== null || expired}
              onChange={(value) => setDrafts((all) => ({ ...all, [argument.id]: value }))}
            />
          ))}
        </div>
      )}
      {shownCommand !== undefined && (
        <ToolCallCode
          label={edited.length === 0 ? "Command" : typeof command === "function" ? "Command, with your changes" : "Command, before your changes"}
          value={shownCommand}
          wrap
        />
      )}
      {asking && !expired && denyReasons && <ToolApprovalReason reasons={denyReasons} onDeny={deny} onBack={stopAsking} />}
      {decision === null && !expired && !asking && variant === "buttons" && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {timeLeft}
          <Button variant="secondary" size="sm" aria-keyshortcuts="Escape" onClick={askWhy}>
            {denyLabel}
            <Kbd className="h-4 bg-card px-1">Esc</Kbd>
          </Button>
          <Button size="sm" aria-keyshortcuts="Enter" disabled={blocked} onClick={approve}>
            {runLabel}
            <Kbd className="h-4 bg-primary-foreground/15 px-1 text-primary-foreground">Enter</Kbd>
          </Button>
        </div>
      )}
      {variant === "slide" && decision === null && !expired && !asking && timeLeft}
      {variant === "slide" && decision !== "denied" && !expired && !asking && (
        <div className="flex min-w-0 items-center gap-2">
          <SlideToConfirm
            label={`Slide to ${runLabel.toLowerCase()}`}
            disabled={blocked && decision === null}
            confirmed={decision === "approved"}
            onConfirm={approve}
          />
          {decision === null && (
            <Button variant="ghost" size="sm" onClick={askWhy} className="shrink-0">
              {denyLabel}
            </Button>
          )}
        </div>
      )}
      {decision === "denied" && (
        <p className="text-ui font-medium text-pretty wrap-break-word text-muted-foreground">
          {reason ? (
            <>
              Not run. The agent was told: <q className="text-foreground">{reason}</q>
            </>
          ) : (
            "Not run. The agent will continue without it."
          )}
        </p>
      )}
      {expired && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 flex-1 basis-40 text-ui font-medium text-pretty text-muted-foreground">Nobody answered in time, so nothing was run.</p>
          {onAskAgain && (
            <Button variant="secondary" size="sm" onClick={onAskAgain}>
              Ask again
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export { ToolApproval, SlideToConfirm }
export type { ToolApprovalProps, ToolApprovalDecision, ToolApprovalGrant, ToolApprovalArgument, ToolApprovalCall, ToolApprovalValues, SlideToConfirmProps }
