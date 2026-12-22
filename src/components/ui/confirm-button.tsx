"use client"

import * as React from "react"
import { CheckIcon, Loader2Icon, RotateCwIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { LabelSwap } from "@/components/ui/label-swap"

type ConfirmStatus = "idle" | "running" | "failed" | "done"
type ConfirmLabels = { confirm: React.ReactNode; running: React.ReactNode; failed: React.ReactNode; done: React.ReactNode }
type Phase = "rest" | "holding" | "asking" | "counting"

// A press shorter than this on a hold button counts as a tap and asks instead.
const TAP = 250

const HINT = {
  press: "Asks once more before it runs.",
  hold: "Hold it down, or press it twice.",
  countdown: "Waits a few seconds before it runs, so you can cancel.",
}

const DURATION = { press: 0, hold: 1200, countdown: 5000 }

// The Cancel circle matches the height of the button beside it.
const SIDE = {
  default: "icon", xs: "icon-xs", sm: "icon-sm", lg: "icon-lg",
  icon: "icon", "icon-xs": "icon-xs", "icon-sm": "icon-sm", "icon-lg": "icon-lg",
} as const

const ENTER = "transition-[background-color,color,opacity,scale] starting:opacity-0 motion-safe:starting:scale-75"

// onClick is left out: a handler there would run on the first press, before anyone confirmed.
type ConfirmButtonProps = Omit<ButtonProps, "loading" | "onClick"> & {
  /** How the action is confirmed. Every mode also works with plain presses. */
  mode?: "press" | "hold" | "countdown"
  /** Where the action stands. Set it from your request. */
  status?: ConfirmStatus
  /** Milliseconds to hold, or to wait before a countdown runs. */
  duration?: number
  labels?: Partial<ConfirmLabels>
  /** Runs once confirmed, and again when the person retries a failure. */
  onConfirm: () => void
  /** Adds an Undo button once done. */
  onUndo?: () => void
}

function ConfirmButton({
  mode = "press",
  status = "idle",
  duration = DURATION[mode],
  labels,
  onConfirm,
  onUndo,
  variant = "destructive",
  size = "default",
  disabled,
  className,
  children,
  ...props
}: ConfirmButtonProps) {
  const hint = React.useId()
  const main = React.useRef<HTMLButtonElement>(null)
  const pressedAt = React.useRef(0)
  const skipClick = React.useRef(false)
  const [current, setPhase] = React.useState<Phase>("rest")
  const [left, setLeft] = React.useState(0)
  const [paused, setPaused] = React.useState(false)
  const phase = status === "idle" && !disabled ? current : "rest"
  const seconds = Math.ceil(duration / 1000)

  const confirm = React.useEffectEvent(() => {
    setPhase("rest")
    onConfirm()
  })

  React.useEffect(() => {
    if (phase !== "holding") return
    const timer = setTimeout(() => {
      // The finger is still down, and letting go will click.
      skipClick.current = true
      confirm()
    }, duration)
    return () => clearTimeout(timer)
  }, [phase, duration])

  React.useEffect(() => {
    if (phase !== "counting" || paused) return
    const timer = setTimeout(() => (left > 1 ? setLeft(left - 1) : confirm()), 1000)
    return () => clearTimeout(timer)
  }, [phase, paused, left])

  const release = () => {
    if (phase !== "holding") return
    skipClick.current = performance.now() - pressedAt.current > TAP
    setPhase("rest")
  }

  const press = (event: React.MouseEvent) => {
    if (skipClick.current) {
      skipClick.current = false
      return
    }
    if (status === "failed") return onConfirm()
    // The second click of a double click must never confirm.
    if (status !== "idle" || event.detail > 1) return
    if (phase === "asking") {
      setPhase("rest")
      return onConfirm()
    }
    if (phase === "counting") return setPhase("rest")
    // Safari does not focus a pressed button, and Escape and blur both need the focus here.
    main.current?.focus()
    setPaused(false)
    setLeft(seconds)
    setPhase(mode === "countdown" ? "counting" : "asking")
  }

  const cancel = () => {
    setPhase("rest")
    main.current?.focus()
  }

  const shown = status !== "idle" ? status : phase
  const busy = status === "running" || status === "done"
  const text = { confirm: "Press again to confirm", running: "Working", failed: "Failed, try again", done: "Done", ...labels }
  const announce: Partial<Record<typeof shown, React.ReactNode>> = {
    asking: "Press again to confirm, or Escape to cancel.",
    counting: `Runs in ${seconds} seconds. Press again to cancel.`,
    running: text.running,
    failed: text.failed,
    done: text.done,
  }

  return (
    <span
      data-slot="confirm-button"
      data-state={shown}
      className="inline-flex max-w-full items-center gap-1.5"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || phase === "rest") return
        // Keeps Escape from also closing a dialog around the button.
        event.stopPropagation()
        skipClick.current = phase === "holding"
        cancel()
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return
        setPaused(false)
        if (phase === "asking") setPhase("rest")
      }}
    >
      <Button
        {...props}
        ref={main}
        type="button"
        // The danger has passed once it is done, so the color goes.
        variant={status === "done" ? "secondary" : variant}
        size={size}
        disabled={disabled}
        aria-disabled={busy || undefined}
        aria-busy={status === "running" || undefined}
        aria-describedby={hint}
        className={(state) =>
          cn(
            "touch-manipulation [-webkit-touch-callout:none]",
            shown === "asking" && "not-focus-visible:shadow-[inset_0_0_0_1.5px_currentColor]",
            busy && "cursor-default",
            typeof className === "function" ? className(state) : className
          )
        }
        onClick={press}
        onKeyDown={(event) => {
          skipClick.current = false
          // A held Enter key repeats its click, which would ask and confirm in one go.
          if (event.repeat && event.key === "Enter") event.preventDefault()
        }}
        onPointerDown={(event) => {
          skipClick.current = false
          if (mode !== "hold" || phase !== "rest" || status !== "idle" || event.button !== 0) return
          pressedAt.current = performance.now()
          setPhase("holding")
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={() => {
          release()
          skipClick.current = false
          setPaused(false)
        }}
        onPointerEnter={(event) => event.pointerType === "mouse" && setPaused(true)}
        onFocus={() => setPaused(true)}
        onContextMenu={(event) => phase === "holding" && event.preventDefault()}
      >
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-[inherit] bg-current ease-linear",
            "transition-[clip-path,opacity] motion-reduce:transition-opacity motion-reduce:[clip-path:none]!"
          )}
          style={{
            opacity: phase === "holding" || phase === "counting" ? 0.16 : 0,
            clipPath: `inset(0 ${phase === "holding" ? 0 : phase === "counting" ? ((left - (paused ? 0 : 1)) / seconds) * 100 : 100}% 0 0)`,
            transitionDuration: phase === "holding" ? `${duration}ms, 80ms` : phase === "counting" ? "1000ms, 160ms" : "220ms",
          }}
        />
        <LabelSwap
          fit="active"
          value={shown}
          labels={{
            rest: children,
            holding: children,
            asking: text.confirm,
            counting: <>Cancel <span aria-hidden className="min-w-[1ch] text-end tabular-nums">{left}</span></>,
            running: <><Loader2Icon aria-hidden className="motion-safe:animate-spin" />{text.running}</>,
            failed: <><RotateCwIcon aria-hidden />{text.failed}</>,
            done: <><CheckIcon aria-hidden className="text-ok" />{text.done}</>,
          }}
        />
      </Button>
      {shown === "asking" && (
        <Button type="button" variant="ghost" size={SIDE[size ?? "default"]} aria-label="Cancel" className={cn(ENTER, "text-ink-3 hover:text-foreground")} onClick={cancel}>
          <XIcon aria-hidden />
        </Button>
      )}
      {shown === "done" && onUndo && (
        <Button
          type="button"
          variant="ghost"
          size={size?.startsWith("icon") ? "sm" : size}
          className={ENTER}
          onClick={() => {
            onUndo()
            cancel()
          }}
        >
          Undo
        </Button>
      )}
      <span id={hint} hidden>{status === "idle" ? HINT[mode] : ""}</span>
      <span role="status" className="sr-only">{announce[shown]}</span>
    </span>
  )
}

export { ConfirmButton }
export type { ConfirmButtonProps, ConfirmStatus }
