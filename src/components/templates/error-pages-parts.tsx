"use client"

import * as React from "react"
import { ArrowRightIcon, CheckIcon, RotateCcwIcon } from "lucide-react"
import { useCountdown } from "@/components/ai/agent-limits"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"

type ErrorMatch = { id: string; title: string; detail?: string; href?: string }
type ErrorAccount = { id: string; email: string; current?: boolean }
type ErrorAction = {
  id: string
  label: string
  icon?: React.ReactNode
  href?: string
  /** Shows a spinner until the promise settles. */
  onAction?: () => void | Promise<unknown>
  /** Takes the place of the button once it worked. */
  done?: string
}

const ROW = "focus-ring flex min-h-12 w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors duration-[160ms] hover:bg-wash disabled:pointer-events-none"
const SLAB = "flex flex-col gap-0.5 rounded-lg bg-wash-faint p-1.5"

function Matches({ items, label }: { items: ErrorMatch[]; label: string }) {
  return (
    <ul aria-label={label} className={SLAB}>
      {items.map((item) => (
        <li key={item.id}>
          <a href={item.href ?? "#"} className={`${ROW} group/match`}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-label font-medium">{item.title}</span>
              {item.detail && <span className="truncate text-caption text-muted-foreground">{item.detail}</span>}
            </span>
            <ArrowRightIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
          </a>
        </li>
      ))}
    </ul>
  )
}

function Accounts({ items, onSwitch }: { items: ErrorAccount[]; onSwitch?: (id: string) => void | Promise<unknown> }) {
  const [busy, setBusy] = React.useState<string | null>(null)
  const [error, setError] = React.useState("")
  const pick = async (item: ErrorAccount) => {
    setBusy(item.id)
    setError("")
    try {
      await onSwitch?.(item.id)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : `${item.email} cannot open it either.`)
    }
    setBusy(null)
  }
  return (
    <div className="flex flex-col gap-2">
      <ul aria-label="Your accounts" className={SLAB}>
        {items.map((item) => (
          <li key={item.id} className="flex min-h-12 items-center gap-3 rounded-md px-3 py-1.5">
            <Avatar size="sm">
              <AvatarFallback>{item.email[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-label font-medium">{item.email}</span>
              {item.current && <span className="text-caption text-muted-foreground">In use, not invited</span>}
            </span>
            {!item.current && (
              <Button focusableWhenDisabled size="sm" variant="outline" loading={busy === item.id} disabled={busy !== null} onClick={() => void pick(item)} aria-label={`Open with ${item.email}`}>
                Open
              </Button>
            )}
          </li>
        ))}
      </ul>
      <p role="alert" className="text-caption text-destructive-ink empty:hidden">
        {error}
      </p>
    </div>
  )
}

function Action({ action, primary }: { action: ErrorAction; primary: boolean }) {
  const [phase, setPhase] = React.useState<"idle" | "busy" | "done" | "failed">("idle")
  const result = React.useRef<HTMLParagraphElement>(null)

  // The button is gone once it worked, so focus moves to what replaced it.
  React.useEffect(() => {
    if (phase === "done") result.current?.focus()
  }, [phase])

  if (phase === "done" && action.done) {
    return (
      <p ref={result} tabIndex={-1} role="status" className="flex min-h-9 animate-in items-center gap-2 text-label font-medium outline-none fade-in duration-[220ms] motion-reduce:animate-none">
        <CheckIcon aria-hidden className="size-4 shrink-0 text-ok" />
        {action.done}
      </p>
    )
  }

  const variant = primary ? "default" : "secondary"
  if (action.href) {
    return (
      <Button variant={variant} nativeButton={false} render={<a href={action.href} />}>
        {action.icon}
        {action.label}
      </Button>
    )
  }
  return (
    <>
      <Button
        focusableWhenDisabled
        variant={variant}
        loading={phase === "busy"}
        onClick={async () => {
          setPhase("busy")
          try {
            await action.onAction?.()
            setPhase(action.done ? "done" : "idle")
          } catch {
            setPhase("failed")
          }
        }}
      >
        {action.icon}
        {action.label}
      </Button>
      {phase === "failed" && (
        <p role="alert" className="self-center text-caption text-destructive-ink">
          That did not work. Try once more.
        </p>
      )}
    </>
  )
}

function Countdown({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const left = useCountdown(seconds, onDone)
  return (
    <p className="text-ui font-normal text-muted-foreground tabular-nums">
      Trying again in {left} s
    </p>
  )
}

type RetryPhase = "waiting" | "trying" | "back"

/** Tries by itself, waiting twice as long after each miss, and stops at a minute between tries. */
function useRetry(after: number | undefined, onRetry: (() => Promise<unknown>) | undefined) {
  const [tries, setTries] = React.useState(0)
  const [phase, setPhase] = React.useState<RetryPhase>("waiting")
  const busy = React.useRef(false)

  const retry = React.useCallback(async () => {
    if (!onRetry || busy.current) return
    busy.current = true
    setPhase("trying")
    try {
      await onRetry()
      // Stays busy: once it is back, a later "online" event has nothing to try.
      setPhase("back")
    } catch {
      busy.current = false
      setPhase("waiting")
      setTries((count) => count + 1)
    }
  }, [onRetry])

  return { phase, tries, retry, seconds: after && Math.min(after * 2 ** tries, 60) }
}

function RetryRow({ phase, tries, seconds, retry }: ReturnType<typeof useRetry>) {
  if (phase === "back") return null
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      {/* A button that loses focus while it works drops keyboard users at the top of the page. */}
      <Button focusableWhenDisabled loading={phase === "trying"} onClick={() => void retry()}>
        <RotateCcwIcon data-icon="inline-start" aria-hidden />
        Try now
      </Button>
      {phase === "waiting" && !!seconds && <Countdown key={tries} seconds={seconds} onDone={retry} />}
      {/* Spoken once per miss. The ticking seconds are not a live region. */}
      <p role="status" className="sr-only">
        {phase === "trying" ? "Trying again" : tries ? "Still not working" : ""}
      </p>
    </div>
  )
}

function RequestId({ id }: { id: string }) {
  return (
    <span className="flex items-center gap-1">
      Request <code className="font-mono">{id}</code>
      <CopyButton value={id} size="icon-xs" aria-label="Copy the request id" />
    </span>
  )
}

export { Accounts, Action, Matches, RequestId, RetryRow, useRetry }
export type { ErrorAccount, ErrorAction, ErrorMatch }
