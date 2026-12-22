"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { TriangleAlertIcon, WifiOffIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { StatusIcon } from "@/components/ui/status-icon"
import { useCountdown } from "@/components/ai/agent-limits"
import { RunCard, RunCardHead, SNAPPY, count, type RunCardProps } from "@/components/ai/run-card"

type ConnectionState =
  | { type: "online" }
  | { type: "offline" }
  /** retryIn is seconds to the next try. Leave it out while a try is in progress. */
  | { type: "reconnecting"; attempt: number; retryIn?: number }
  | { type: "catching-up"; received: number; missed: number }
  | { type: "resumed"; missed?: number }
  | { type: "degraded"; provider: string; reason?: string }
  /** The run cannot be picked up again. savedUpTo names the last thing kept, such as "step 6 of 9". */
  | { type: "lost"; savedUpTo?: string }

type ConnectionType = ConnectionState["type"]

type ConnectionStatusProps = Omit<RunCardProps, "morph" | "announce" | "children"> & {
  state: ConnectionState
  /** The server keeps working while this client is away. */
  runContinues?: boolean
  draftSaved?: boolean
  /** Messages that send once the connection is back. */
  queued?: number
  onRetry?: () => void
  /** Leave a degraded provider for another model. */
  onSwitch?: () => void
  /** Start again from the last saved point of a lost run. */
  onRestart?: () => void
  onDismiss?: () => void
  /** pill keeps to one line, for a chat header. */
  variant?: "card" | "pill"
}

const TITLE: Record<ConnectionType, string> = {
  online: "Connected",
  offline: "You are offline",
  reconnecting: "Reconnecting",
  "catching-up": "Catching up",
  resumed: "Back online",
  degraded: "Slow responses",
  lost: "This run could not be resumed",
}

const PILL: Record<ConnectionType, string> = { ...TITLE, offline: "Offline", degraded: "Slow", lost: "Run lost" }

function ConnectionIcon({ type }: { type: ConnectionType }) {
  switch (type) {
    case "offline":
      return <WifiOffIcon aria-hidden className="size-4 text-ink-3" />
    case "reconnecting":
    case "catching-up":
      return <StatusIcon aria-hidden status="running" />
    case "degraded":
      return <TriangleAlertIcon aria-hidden className="size-4 text-warn" />
    case "lost":
      return <StatusIcon aria-hidden status="failed" />
    default:
      return <StatusIcon aria-hidden status="done" />
  }
}

function RetryIn({ seconds }: { seconds: number }) {
  const left = useCountdown(seconds)
  return left > 0 ? (
    <>
      Next try in <span className="tabular-nums">{left}s</span>
    </>
  ) : (
    "Trying now"
  )
}

function detailOf(state: ConnectionState, { runContinues, draftSaved, queued = 0 }: Pick<ConnectionStatusProps, "runContinues" | "draftSaved" | "queued">) {
  switch (state.type) {
    case "online":
      return ""
    case "offline":
    case "reconnecting":
      return [
        runContinues && "The run is still going on the server.",
        draftSaved && "Your draft is saved.",
        queued > 0 && `${count(queued, "message")} will send when you are back.`,
      ]
        .filter(Boolean)
        .join(" ")
    case "catching-up":
      return `Loading what the agent did while you were away.`
    case "resumed":
      return state.missed ? `${count(state.missed, "update")} added. The answer picks up where it stopped.` : "Nothing was missed."
    case "degraded":
      return state.reason ?? `${state.provider} is taking longer than usual. Your run is still going.`
    case "lost":
      return state.savedUpTo ? `Everything up to ${state.savedUpTo} is saved.` : "Nothing after your last message was saved."
  }
}

function ConnectionStatus({
  state,
  runContinues,
  draftSaved,
  queued,
  onRetry,
  onSwitch,
  onRestart,
  onDismiss,
  variant = "card",
  className,
  ...props
}: ConnectionStatusProps) {
  const reduce = useReducedMotion()
  const rootRef = React.useRef<HTMLDivElement>(null)
  const { type } = state
  const detail = detailOf(state, { runContinues, draftSaved, queued })
  const title = type === "degraded" ? `${state.provider} is slow` : TITLE[type]
  // Said once per state. Attempts, countdowns and update counts change too often to read out.
  const announce = type === "online" ? "" : `${title}. ${type === "resumed" ? "" : detail}`.trim()

  if (variant === "pill") {
    return (
      <span className={cn("inline-flex", className)}>
        <span aria-live="polite" className="sr-only">
          {announce}
        </span>
        {type !== "online" && (
          <span data-slot="connection-status" data-state={type} className="inline-flex h-7 items-center gap-1.5 rounded-full bg-wash px-2.5 text-ui font-medium whitespace-nowrap [&_svg]:size-3.5">
            <ConnectionIcon type={type} />
            <span aria-hidden>{PILL[type]}</span>
            {type === "catching-up" && (
              <span className="text-muted-foreground tabular-nums">
                {state.received} of {state.missed}
              </span>
            )}
            {(type === "offline" || type === "reconnecting") && onRetry && (
              <button type="button" onClick={onRetry} className="press hit-area -mr-1 rounded-full px-1 text-muted-foreground outline-none hover:text-foreground focus-visible:shadow-focus">
                Retry
              </button>
            )}
          </span>
        )}
      </span>
    )
  }

  const dismiss = (type === "resumed" || type === "degraded") && onDismiss && (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Dismiss"
      onClick={() => {
        // The card leaves with its button, so the empty wrapper keeps the place in the tab order.
        rootRef.current?.focus({ preventScroll: true })
        onDismiss()
      }}
    >
      <XIcon />
    </Button>
  )

  return (
    <div ref={rootRef} tabIndex={-1} className="w-full min-w-0 outline-none">
      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
      <AnimatePresence initial={false}>
        {type !== "online" && (
          <motion.div
            key="status"
            // The clip leaves 4px for the ring and the focus ring of the card inside.
            className="-m-1 overflow-clip p-1"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={reduce ? { opacity: { duration: 0.16 }, height: { duration: 0 } } : SNAPPY}
          >
            <RunCard data-slot="connection-status" data-state={type} aria-label="Connection" morph className={className} {...props}>
              <motion.div key={type} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.22 }}>
                <RunCardHead
                  icon={<ConnectionIcon type={type} />}
                  title={title}
                  detail={
                    <>
                      {detail}
                      {type === "reconnecting" && (
                        <span className="block">
                          {state.retryIn === undefined ? "Trying now" : <RetryIn key={state.attempt} seconds={state.retryIn} />}
                          {state.attempt > 1 && <span className="tabular-nums">, attempt {state.attempt}</span>}
                        </span>
                      )}
                    </>
                  }
                  meta={type === "catching-up" ? `${state.received} of ${state.missed}` : undefined}
                  close={dismiss}
                  actions={
                    <>
                      {(type === "offline" || type === "reconnecting") && onRetry && (
                        <Button variant="secondary" size="sm" onClick={onRetry}>
                          Retry now
                        </Button>
                      )}
                      {type === "degraded" && onSwitch && (
                        <Button variant="secondary" size="sm" onClick={onSwitch}>
                          Switch model
                        </Button>
                      )}
                      {type === "lost" && onRestart && (
                        <Button size="sm" onClick={onRestart}>
                          {state.savedUpTo ? "Continue from there" : "Start again"}
                        </Button>
                      )}
                    </>
                  }
                />
                {type === "catching-up" && (
                  <Progress value={(state.received / Math.max(1, state.missed)) * 100} aria-label="Updates received" className="pt-1 pr-2 pb-2 pl-8.5" />
                )}
              </motion.div>
            </RunCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export { ConnectionStatus }
export type { ConnectionStatusProps, ConnectionState }
