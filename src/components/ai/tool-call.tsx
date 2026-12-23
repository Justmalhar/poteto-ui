"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { BanIcon, CheckIcon, ChevronRightIcon, PauseIcon, PlayIcon, ShieldAlertIcon, WrenchIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Spinner } from "@/components/ui/spinner"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"

type ToolCallStatus = "pending" | "running" | "paused" | "awaiting-approval" | "done" | "error" | "cancelled"

type ToolCallAction = {
  label: string
  icon: React.ReactNode
  onClick?: () => void
}

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

function formatDuration(seconds: number) {
  // Under 0.05s the one-decimal form reads "0.0s", so short spans print whole milliseconds.
  if (seconds > 0 && seconds < 0.05) return `${Math.max(1, Math.round(seconds * 1000))}ms`
  // 59.95 and up would print as "60.0s", so they take the minutes form.
  if (seconds < 59.95) return `${seconds.toFixed(1)}s`
  const whole = Math.round(seconds)
  return `${Math.floor(whole / 60)}m ${whole % 60}s`
}

function formatToolValue(value: unknown) {
  return typeof value === "string" ? value : JSON.stringify(value, null, 2)
}

// Milliseconds since the last start, ticking until `end`. Drives scripted demos and replays.
function usePlayhead(end: number, tick = 100) {
  const [t, setT] = React.useState(0)
  const [run, setRun] = React.useState(0)
  React.useEffect(() => {
    const started = performance.now()
    const id = setInterval(() => {
      const next = Math.min(end, performance.now() - started)
      setT(next)
      if (next >= end) clearInterval(id)
    }, tick)
    return () => clearInterval(id)
  }, [end, tick, run])
  return {
    t,
    done: t >= end,
    replay: () => {
      setT(0)
      setRun((r) => r + 1)
    },
  }
}

function ToolStatus({
  status,
  duration,
  label,
  className,
}: {
  status: ToolCallStatus
  duration?: number
  /** Replaces the word shown while pending. */
  label?: string
  className?: string
}) {
  return (
    <span
      data-slot="tool-status"
      data-status={status}
      aria-live="polite"
      className={cn("inline-flex shrink-0 items-center gap-1.5 text-caption font-medium text-muted-foreground", className)}
    >
      {status === "pending" && <span className="text-shimmer">{label ?? "Pending"}</span>}
      {status === "running" && (
        <>
          <Spinner aria-hidden className="size-3.5" />
          Running
        </>
      )}
      {status === "paused" && (
        <>
          <PauseIcon aria-hidden className="size-3.5" />
          Paused
        </>
      )}
      {status === "awaiting-approval" && (
        <>
          <ShieldAlertIcon aria-hidden className="size-3.5 text-warn" />
          Needs approval
        </>
      )}
      {status === "done" && (
        <>
          <CheckIcon aria-hidden className="size-3.5 text-ok" strokeWidth={2.5} />
          {duration !== undefined ? <span className="font-mono tabular-nums">{formatDuration(duration)}</span> : "Done"}
          <span className="sr-only">Done</span>
        </>
      )}
      {status === "error" && (
        <>
          <XIcon aria-hidden className="size-3.5 text-destructive" strokeWidth={2.5} />
          Failed
        </>
      )}
      {status === "cancelled" && (
        <>
          <BanIcon aria-hidden className="size-3.5" />
          Cancelled
        </>
      )}
    </span>
  )
}

function ToolCallCode({
  label,
  value,
  tone = "default",
  wrap = false,
  streaming = false,
  className,
}: {
  label: string
  value: unknown
  tone?: "default" | "error"
  wrap?: boolean
  /** The value is still arriving: a caret marks the end, the view follows it, and there is nothing to copy yet. */
  streaming?: boolean
  className?: string
}) {
  const code = formatToolValue(value)
  const contentRef = React.useRef<HTMLPreElement>(null)

  React.useEffect(() => {
    const content = contentRef.current
    if (streaming && content) content.scrollTop = content.scrollHeight
  }, [streaming, code])

  return (
    <CodeBlock size="sm" variant={tone === "error" ? "destructive" : "default"} className={className}>
      <CodeBlockHeader>
        <CodeBlockTitle>{label}</CodeBlockTitle>
        {!streaming && (
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        )}
      </CodeBlockHeader>
      <CodeBlockContent ref={contentRef} aria-busy={streaming || undefined} wrap={wrap || streaming} className="max-h-56">
        {streaming ? (
          <span>
            {code}
            <span aria-hidden className="ms-px inline-block h-[1em] w-[7px] translate-y-[2px] rounded-dot bg-foreground animate-blink motion-reduce:animate-none" />
          </span>
        ) : (
          code
        )}
      </CodeBlockContent>
    </CodeBlock>
  )
}

function ToolCallIcon({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-7 shrink-0 place-items-center rounded-full bg-wash text-ink-3 [&_svg]:size-3.5", className)}
    >
      {children ?? <WrenchIcon />}
    </span>
  )
}

// Icon, name and description, then the status. On a narrow card the status drops under the
// name instead of squeezing it to a few letters.
function ToolCallHead({
  icon,
  name,
  description,
  children,
}: {
  icon?: React.ReactNode
  name: React.ReactNode
  description?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <>
      <ToolCallIcon>{icon}</ToolCallIcon>
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex min-w-0 grow basis-36 flex-col">
          <span className="truncate text-label font-medium text-foreground">{name}</span>
          {description && <span className="truncate text-caption font-medium text-muted-foreground">{description}</span>}
        </span>
        {children}
      </span>
    </>
  )
}

function subscribeCoarse(onChange: () => void) {
  const query = window.matchMedia("(pointer: coarse)")
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function useCoarsePointer() {
  return React.useSyncExternalStore(
    subscribeCoarse,
    () => window.matchMedia("(pointer: coarse)").matches,
    () => false
  )
}

// Arc geometry, in px from the card's top-right corner: the corner of a 20px radius card
// has its center at (-20, 20); buttons ride a circle 42px out from it (20 radius + 8 gap + 14 half button).
const ARC_RADIUS = 42
const ARC_ANGLES = [100, 45, -10]
const HIDE = { x: -20, y: 20 }

function arcPoint(degrees: number) {
  const t = (degrees * Math.PI) / 180
  return { x: HIDE.x + ARC_RADIUS * Math.cos(t), y: HIDE.y - ARC_RADIUS * Math.sin(t) }
}

function ToolCallActions({ actions, open }: { actions: ToolCallAction[]; open: boolean }) {
  const reduce = useReducedMotion()
  // ponytail: three slots on the arc; a fourth would need the arc to run onto the straight edges
  const shown = actions.slice(0, ARC_ANGLES.length)
  return (
    <div data-slot="tool-call-actions" className="absolute top-0 right-0 z-0 size-0">
      {/* Spans the gap between the card and the arc, so the pointer can reach a button without closing them. */}
      {open && <span aria-hidden className="absolute -top-9 -left-[42px] h-[78px] w-[78px] pointer-coarse:hidden" />}
      {shown.map((action, i) => {
        const point = arcPoint(ARC_ANGLES[i])
        const delay = open ? i * 0.09 : (shown.length - 1 - i) * 0.05
        return (
          <motion.div
            key={action.label}
            className={cn("absolute", !open && "pointer-events-none")}
            style={{ left: point.x - 14, top: point.y - 14 }}
            initial={false}
            animate={{ x: open ? 0 : HIDE.x - point.x, y: open ? 0 : HIDE.y - point.y, scale: open ? 1 : 0.4 }}
            transition={reduce ? { duration: 0 } : { ...SNAPPY, delay }}
          >
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={action.label}
              title={action.label}
              onClick={action.onClick}
              className="text-ink-3 hover:text-foreground"
            >
              {action.icon}
            </Button>
          </motion.div>
        )
      })}
    </div>
  )
}

function ToolCallProgress({ value, label, paused, onResume }: { value?: number; label?: React.ReactNode; paused: boolean; onResume?: () => void }) {
  const percent = value === undefined ? undefined : Math.min(100, Math.max(0, value))
  return (
    <div data-slot="tool-call-progress" className="flex min-w-0 flex-col gap-2 px-4 pb-4">
      {percent !== undefined && (
        <Progress
          value={percent}
          aria-label="Progress"
          className={cn(paused && "**:data-[slot=progress-indicator]:bg-ink-36")}
        />
      )}
      <div className="flex min-w-0 items-center gap-3 text-caption text-muted-foreground">
        <span className="min-w-0 flex-1 text-pretty wrap-break-word tabular-nums">{label}</span>
        {percent !== undefined && <span className="shrink-0 tabular-nums">{Math.floor(percent)}%</span>}
        {paused && onResume && (
          <Button variant="secondary" size="xs" onClick={onResume}>
            <PlayIcon data-icon="inline-start" aria-hidden />
            Resume
          </Button>
        )}
      </div>
    </div>
  )
}

type ToolCallProps = Omit<React.ComponentProps<"div">, "title"> & {
  name: string
  status?: ToolCallStatus
  icon?: React.ReactNode
  description?: React.ReactNode
  args?: unknown
  /** The arguments are still arriving. Pass the text so far, even when it is not valid JSON yet. */
  argsStreaming?: boolean
  /** How far the call has come, 0 to 100. Shown until the call is done. */
  progress?: number
  /** What the progress counts, such as "412 of 1,200 files", or why the call is paused. */
  progressLabel?: React.ReactNode
  /** Adds a Resume button while paused. */
  onResume?: () => void
  result?: unknown
  error?: string
  duration?: number
  actions?: ToolCallAction[]
  defaultOpen?: boolean
  stroke?: boolean
}

function ToolCall({
  name,
  status = "done",
  icon,
  description,
  args,
  argsStreaming = false,
  progress,
  progressLabel,
  onResume,
  result,
  error,
  duration,
  actions,
  defaultOpen = false,
  stroke = true,
  className,
  children,
  ...props
}: ToolCallProps) {
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const coarse = useCoarsePointer()
  const hasBody = args !== undefined || result !== undefined || error !== undefined || children !== undefined
  const paused = status === "paused"
  const hasProgress = status !== "done" && (progress !== undefined || progressLabel !== undefined || (paused && onResume !== undefined))

  const head = (
    <>
      <ToolCallHead icon={icon} name={name} description={description}>
        <ToolStatus status={status} duration={duration} label={argsStreaming ? "Writing input" : undefined} />
      </ToolCallHead>
      {hasBody && (
        <ChevronRightIcon
          aria-hidden
          className="size-3.5 shrink-0 text-ink-3 transition-transform duration-[260ms] ease-out-soft group-data-[panel-open]/tool-head:rotate-90 motion-reduce:transition-none"
        />
      )}
    </>
  )

  return (
    <div
      data-slot="tool-call"
      data-status={status}
      className={cn("relative w-full min-w-0", className)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
      {...props}
    >
      <Collapsible
        defaultOpen={defaultOpen}
        className={cn("relative z-10 flex flex-col rounded-lg bg-card", stroke && "shadow-ring")}
      >
        {hasBody ? (
          <CollapsibleTrigger className="group/tool-head flex w-full min-w-0 items-center gap-3 rounded-lg p-4 text-left outline-none focus-visible:shadow-focus motion-safe:active:not-data-disabled:scale-[0.99]">
            {head}
          </CollapsibleTrigger>
        ) : (
          <div className="flex w-full min-w-0 items-center gap-3 p-4">{head}</div>
        )}
        {hasProgress && <ToolCallProgress value={progress} label={progressLabel} paused={paused} onResume={onResume} />}
        {hasBody && (
          <CollapsibleContent>
            <div className="flex flex-col gap-2 px-4 pb-4">
              {args !== undefined && <ToolCallCode label={argsStreaming ? "Arguments, still arriving" : "Arguments"} value={args} streaming={argsStreaming} />}
              {result !== undefined && <ToolCallCode label="Result" value={result} />}
              {error !== undefined && <ToolCallCode label="Error" value={error} tone="error" />}
              {children}
            </div>
          </CollapsibleContent>
        )}
      </Collapsible>
      {actions && actions.length > 0 && <ToolCallActions actions={actions} open={hovered || focused || coarse} />}
    </div>
  )
}

export { ToolCall, ToolCallActions, ToolCallCode, ToolCallHead, ToolCallIcon, ToolStatus, formatDuration, formatToolValue, usePlayhead }
export type { ToolCallProps, ToolCallStatus, ToolCallAction }
