"use client"

import * as React from "react"
import { GaugeIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel } from "@/components/ui/progress"

type AgentLimitMeter = {
  label: string
  used: number
  limit: number
  /** Formats used and limit for display. Defaults to grouped digits. */
  format?: (value: number) => string
}

type AgentLimitTone = "ok" | "warn" | "full"

const toneOf = (ratio: number, warnAt: number): AgentLimitTone => (ratio >= 1 ? "full" : ratio >= warnAt ? "warn" : "ok")

const grouped = (value: number) => value.toLocaleString("en-US")

// Seconds left, ticking down once a second. Restarts when the prop changes.
function useCountdown(seconds: number | undefined, onDone?: () => void) {
  const [left, setLeft] = React.useState(seconds ?? 0)
  const [source, setSource] = React.useState(seconds)
  if (source !== seconds) {
    setSource(seconds)
    setLeft(seconds ?? 0)
  }
  const done = React.useRef(onDone)
  React.useEffect(() => {
    done.current = onDone
  })
  React.useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => {
      setLeft((s) => s - 1)
      if (left === 1) done.current?.()
    }, 1000)
    return () => clearTimeout(timer)
  }, [left])
  return left
}

const pad = (n: number) => String(n).padStart(2, "0")

function formatLeft(seconds: number) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}h ${pad(m)}m ${pad(s)}s`
  return m > 0 ? `${m}m ${pad(s)}s` : `${s}s`
}

function Countdown({ seconds, onReset, className }: { seconds?: number; onReset?: () => void; className?: string }) {
  const left = useCountdown(seconds, onReset)
  if (seconds === undefined) return null
  return (
    <span className={cn("text-caption text-muted-foreground", className)}>
      {left > 0 ? (
        <>
          Resets in <span className="tabular-nums">{formatLeft(left)}</span>
        </>
      ) : (
        "Limits have reset"
      )}
    </span>
  )
}

const fillClass: Record<AgentLimitTone, string> = {
  ok: "[&_[data-slot=progress-indicator]]:bg-foreground",
  warn: "[&_[data-slot=progress-indicator]]:bg-warn",
  full: "[&_[data-slot=progress-indicator]]:bg-destructive",
}

function AgentLimitBar({ meter, warnAt }: { meter: AgentLimitMeter; warnAt: number }) {
  const format = meter.format ?? grouped
  const ratio = meter.limit > 0 ? meter.used / meter.limit : 1
  const tone = toneOf(ratio, warnAt)
  const text = `${format(Math.min(meter.used, meter.limit))} of ${format(meter.limit)}`
  return (
    <Progress
      value={Math.min(ratio, 1) * 100}
      getAriaValueText={() => text}
      data-tone={tone}
      className={cn("gap-y-2 [&_[data-slot=progress-track]]:h-2", fillClass[tone])}
    >
      <ProgressLabel className="text-ui">{meter.label}</ProgressLabel>
      <span className="ml-auto text-ui text-muted-foreground tabular-nums data-[tone=full]:text-destructive" data-tone={tone}>
        {text}
      </span>
    </Progress>
  )
}

type AgentLimitsProps = React.ComponentProps<"div"> & {
  /** Plan name shown as a badge in the head. */
  plan: string
  meters: AgentLimitMeter[]
  title?: string
  /** Seconds until the limits reset. Counts down in place. */
  resetIn?: number
  onReset?: () => void
  onUpgrade?: () => void
  upgradeLabel?: string
  /** Share of a limit, 0 to 1, where its bar turns amber. */
  warnAt?: number
  stroke?: boolean
}

function AgentLimits({
  plan,
  meters,
  title = "Usage",
  resetIn,
  onReset,
  onUpgrade,
  upgradeLabel = "Upgrade",
  warnAt = 0.8,
  stroke = true,
  className,
  ...props
}: AgentLimitsProps) {
  return (
    <div
      data-slot="agent-limits"
      className={cn("flex w-[320px] max-w-full flex-col gap-4 rounded-lg bg-card p-4 text-card-foreground", stroke && "shadow-ring", className)}
      {...props}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-title font-medium">{title}</span>
        <Badge variant="wash">{plan}</Badge>
      </div>
      <div className="flex flex-col gap-4">
        {meters.map((meter) => (
          <AgentLimitBar key={meter.label} meter={meter} warnAt={warnAt} />
        ))}
      </div>
      {(resetIn !== undefined || onUpgrade) && (
        <div className="flex min-h-7 flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <Countdown seconds={resetIn} onReset={onReset} />
          {onUpgrade && (
            <Button size="sm" onClick={onUpgrade} className="ml-auto">
              {upgradeLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

type AgentLimitNoticeProps = React.ComponentProps<"div"> & {
  /** One line on what ran out. */
  reason: React.ReactNode
  resetIn?: number
  onReset?: () => void
  onUpgrade?: () => void
  upgradeLabel?: string
}

function AgentLimitNotice({
  reason,
  resetIn,
  onReset,
  onUpgrade,
  upgradeLabel = "Upgrade",
  className,
  ...props
}: AgentLimitNoticeProps) {
  return (
    <div
      data-slot="agent-limit-notice"
      className={cn("flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-card py-2 pr-2 pl-3.5 shadow-ring", className)}
      {...props}
    >
      <GaugeIcon aria-hidden className="size-4 shrink-0 text-destructive" />
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        {/* The alert wraps only the reason, so the ticking countdown is not re-announced every second. */}
        <p role="alert" className="text-ui font-medium text-foreground">
          {reason}
        </p>
        <Countdown seconds={resetIn} onReset={onReset} />
      </div>
      {onUpgrade && (
        <Button variant="secondary" size="sm" onClick={onUpgrade} className="ml-auto">
          {upgradeLabel}
        </Button>
      )}
    </div>
  )
}

export { AgentLimits, AgentLimitNotice, useCountdown }
export type { AgentLimitsProps, AgentLimitNoticeProps, AgentLimitMeter, AgentLimitTone }
