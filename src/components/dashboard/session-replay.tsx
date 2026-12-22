"use client"

import * as React from "react"
import { ChevronsRightIcon, CircleXIcon, LockIcon, MonitorIcon, PauseIcon, PlayIcon, RadioIcon, SkipBackIcon, SkipForwardIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"
import { SessionNow, SessionStepList } from "@/components/dashboard/session-replay-steps"
import { SessionTimeline } from "@/components/dashboard/session-replay-timeline"
import { advance, buildAxis, findMarks, formatClock, formatCost, formatSpan, playLength, stepAt, stepEnd, type SessionStep, type SessionStepKind, type SessionStepStatus } from "@/components/dashboard/session-replay-time"

const SPEEDS = [1, 2, 5, 10]
const SPEED_ITEMS = SPEEDS.map((speed) => ({ value: speed, label: `${speed}x` }))

function SessionScreen({ step, active, screen }: { step?: SessionStep; active: SessionStep; screen: { width: number; height: number } }) {
  const hidden = active.private || step?.private
  const at = !hidden && active.id === step?.id ? step.at : undefined
  return (
    <div
      role="img"
      aria-label={hidden ? "Screen, private" : step ? `Screen, ${step.label}` : "Screen, nothing open yet"}
      className="@container relative w-full overflow-hidden rounded-md bg-surface"
      style={{ aspectRatio: `${screen.width} / ${screen.height}` }}
    >
      <div inert className="size-full">
        {hidden ? (
          <div className="grid size-full place-content-center justify-items-center gap-2 text-ui font-medium text-muted-foreground">
            <LockIcon className="size-5" />
            Screen hidden
          </div>
        ) : typeof step?.view === "string" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={step.view} alt="" draggable={false} className="size-full object-cover object-top" />
        ) : step ? (
          // The angle trick turns two lengths into a plain number, so the page scales with the panel without measuring it.
          <div className="origin-top-left" style={{ width: screen.width, height: screen.height, transform: `scale(tan(atan2(100cqw, ${screen.width}px)))` }}>
            {step.view}
          </div>
        ) : (
          <div className="grid size-full place-content-center justify-items-center gap-2 text-ui font-medium text-muted-foreground">
            <MonitorIcon className="size-5" />
            No page open yet
          </div>
        )}
      </div>
      {at && (
        <span
          key={active.id}
          aria-hidden
          className="absolute size-0 animate-in fade-in duration-[260ms] motion-reduce:animate-none"
          style={{ left: `${(at.x / screen.width) * 100}%`, top: `${(at.y / screen.height) * 100}%` }}
        >
          <span className="absolute size-8 -translate-1/2 rounded-full bg-foreground/15 shadow-[inset_0_0_0_1.5px_var(--foreground)]" />
          <MousePointerIcon />
        </span>
      )}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-ring-inset" />
    </div>
  )
}

function MousePointerIcon() {
  return (
    <svg viewBox="0 0 24 24" className="absolute -top-0.5 -left-0.5 size-5 fill-foreground stroke-card" strokeWidth={1.5} strokeLinejoin="round">
      <path d="M4 4.1 10.6 20l2.4-6.9L20 10.7Z" />
    </svg>
  )
}

type SessionReplayProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title: React.ReactNode
  /** Every step so far, oldest first, with real start times and durations in seconds. */
  steps: SessionStep[]
  /** The session is still running, so the timeline has a live edge. */
  live?: boolean
  /** Session length in seconds. Defaults to the end of the last step. While live, send the time elapsed so far. */
  duration?: number
  /** Seconds to open at, such as the moment in a shared link. A live session opens at its live edge without it. */
  defaultTime?: number
  defaultSpeed?: number
  /** Waits longer than this many seconds are folded on the timeline. */
  foldAfter?: number
  /** Pixel size of the screens. */
  screen?: { width: number; height: number }
  /** Returns the address of a moment. Adds a button that copies it. */
  linkFor?: (seconds: number) => string
}

function SessionReplay({ title, steps, live = false, duration, defaultTime, defaultSpeed = 1, foldAfter = 10, screen = { width: 800, height: 450 }, linkFor, state, action, className, ...props }: SessionReplayProps) {
  const end = duration ?? Math.max(0, ...steps.map(stepEnd))
  const axis = React.useMemo(() => buildAxis(steps, end, foldAfter), [steps, end, foldAfter])
  const marks = React.useMemo(() => findMarks(steps, axis), [steps, axis])

  // One number drives the whole panel. "end" pins it to the last moment, which moves while the session is live.
  const [position, setPosition] = React.useState<number | "end">(defaultTime ?? (live ? "end" : 0))
  const [playing, setPlaying] = React.useState(false)
  const [speed, setSpeed] = React.useState(defaultSpeed)
  const [skip, setSkip] = React.useState(true)
  const root = React.useRef<HTMLDivElement>(null)
  const time = position === "end" ? end : Math.min(position, end)
  const atEnd = position === "end" || time >= end
  // Where playback counts from. A new object restarts the count, so a seek while playing carries on from there.
  const [anchor, setAnchor] = React.useState({ from: time })

  const seek = React.useCallback((to: number) => {
    setPosition(to)
    setAnchor({ from: to })
  }, [])
  const selectStep = React.useCallback((step: SessionStep) => seek(step.start), [seek])

  const latest = React.useRef(time)
  React.useEffect(() => {
    latest.current = time
  }, [time])

  React.useEffect(() => {
    if (!playing) return
    const from = latest.current
    const began = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const next = advance(axis, from, (now - began) / 1000, speed, skip)
      if (next >= axis.end) {
        setPosition("end")
        setPlaying(false)
        return
      }
      setPosition(next)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, axis, speed, skip, anchor])

  // Nobody is watching a hidden tab or a panel that scrolled away, so playback stops there.
  React.useEffect(() => {
    if (!playing || !root.current) return
    const stop = () => setPlaying(false)
    const onHide = () => document.hidden && stop()
    const seen = new IntersectionObserver(([entry]) => !entry.isIntersecting && stop())
    seen.observe(root.current)
    document.addEventListener("visibilitychange", onHide)
    return () => {
      seen.disconnect()
      document.removeEventListener("visibilitychange", onHide)
    }
  }, [playing])

  const following = live && position === "end"
  const active = following || playing
  const toggle = () => {
    if (following) return seek(end)
    if (!playing && atEnd) seek(0)
    setPlaying(!playing)
  }

  const step = stepAt(steps, time)
  const index = steps.indexOf(step)
  const hasScreens = steps.some((s) => s.view !== undefined)
  const onScreen = hasScreens ? steps.slice(0, index + 1).findLast((s) => s.view !== undefined) : undefined
  const firstError = steps.find((s) => s.status === "failed")
  const spent = steps.reduce((sum, s) => sum + (s.cost && stepEnd(s) <= time ? s.cost : 0), 0)
  const total = steps.reduce((sum, s) => sum + (s.cost ?? 0), 0)
  const wait = axis.pieces.find((p) => p.wait && time >= p.from && time < p.to)

  return (
    <DashboardPanel
      title={title}
      state={state}
      action={
        <>
          {firstError && !state && (
            <Button variant="secondary" size="sm" onClick={() => seek(firstError.start)}>
              <CircleXIcon aria-hidden data-icon="inline-start" className="text-destructive" />
              First error
            </Button>
          )}
          {action}
        </>
      }
      className={cn("w-full", className)}
      {...props}
    >
      {step && (
        <div ref={root} data-slot="session-replay" className="grid min-w-0 gap-3 @2xl/panel:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="flex min-w-0 flex-col gap-3">
            {hasScreens && <SessionScreen step={onScreen} active={step} screen={screen} />}
            <SessionNow step={step} time={time} playing={active} className={hasScreens ? "h-52 @2xl/panel:h-40" : "h-72"} />
          </div>
          {/* A narrow panel keeps the player whole and puts the list after it. */}
          <div className="relative order-last h-60 min-w-0 @2xl/panel:order-none @2xl/panel:h-auto">
            <SessionStepList steps={steps} activeId={step.id} onSelect={selectStep} className="absolute inset-0" />
          </div>
          <div className="flex min-w-0 flex-col gap-3 @2xl/panel:col-span-2">
            <SessionTimeline steps={steps} axis={axis} marks={marks} time={time} playing={active} onSeek={seek} onToggle={toggle} />
            <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <div className="-ms-2 flex items-center gap-1">
                <Button variant="ghost" size="icon" aria-label="Previous step" disabled={index <= 0 && time <= 0} onClick={() => seek(time - step.start > 1.5 || index === 0 ? step.start : steps[index - 1].start)}>
                  <SkipBackIcon />
                </Button>
                <Button size="icon" aria-label={active ? "Pause" : atEnd ? "Play from the start" : "Play"} onClick={toggle}>
                  {active ? <PauseIcon className="fill-current" /> : <PlayIcon className="translate-x-px fill-current" />}
                </Button>
                <Button variant="ghost" size="icon" aria-label="Next step" disabled={index >= steps.length - 1} onClick={() => seek(steps[index + 1].start)}>
                  <SkipForwardIcon />
                </Button>
              </div>
              <p className="text-label font-medium whitespace-nowrap tabular-nums">
                {formatClock(time)} <span className="text-muted-foreground">of {formatClock(end)}</span>
              </p>
              {live && (
                <Button variant={following ? "ghost" : "secondary"} size="sm" aria-disabled={following} onClick={() => { setPlaying(false); setPosition("end") }} className="aria-disabled:pointer-events-none">
                  <RadioIcon aria-hidden data-icon="inline-start" className={following ? "text-destructive" : undefined} />
                  {following ? "Live" : "Go to live"}
                </Button>
              )}
              <div className="ms-auto flex items-center gap-1.5">
                {axis.waited > 0 && (
                  <Button variant="secondary" size="sm" aria-pressed={skip} onClick={() => setSkip(!skip)} className="aria-pressed:bg-wash-on not-aria-pressed:bg-transparent not-aria-pressed:text-muted-foreground not-aria-pressed:shadow-ring">
                    <ChevronsRightIcon aria-hidden data-icon="inline-start" />
                    Skip waits
                  </Button>
                )}
                <Select items={SPEED_ITEMS} value={speed} onValueChange={(value) => value && setSpeed(value)}>
                  <SelectTrigger size="sm" aria-label="Playback speed" className="h-7 rounded-full tabular-nums">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SPEED_ITEMS.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {linkFor && <CopyButton value={() => linkFor(Math.floor(time))} aria-label={`Copy a link to ${formatClock(time)}`} />}
              </div>
            </div>
            <div className="flex min-w-0 flex-wrap justify-between gap-x-4 gap-y-0.5 text-caption font-medium text-muted-foreground tabular-nums">
              <p>
                {wait && skip && playing
                  ? `Skipping a wait of ${formatSpan(wait.to - wait.from)}`
                  : axis.waited > 0
                    ? `${formatSpan(end)} in all, ${formatSpan(axis.waited)} of it waiting. Plays in ${formatSpan(playLength(axis, skip) / speed)}.`
                    : `${steps.length} steps in ${formatSpan(end)}`}
              </p>
              {total > 0 && <p>{live && atEnd ? `${formatCost(total)} so far` : `${formatCost(spent)} spent of ${formatCost(total)}`}</p>}
            </div>
          </div>
        </div>
      )}
    </DashboardPanel>
  )
}

export { SessionReplay }
export type { SessionReplayProps, SessionStep, SessionStepKind, SessionStepStatus }
