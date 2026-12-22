"use client"

import * as React from "react"
import { CoinsIcon, HandIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatClock, formatCost, formatSpan, stepAt, stepEnd, toShare, toTime, type SessionAxis, type SessionMark, type SessionStep } from "@/components/dashboard/session-replay-time"

const MARKS = {
  error: { icon: XIcon, word: "Error", className: "bg-destructive text-white" },
  approval: { icon: HandIcon, word: "Approval", className: "bg-warn text-black" },
  cost: { icon: CoinsIcon, word: "Cost jump", className: "bg-foreground text-background" },
} satisfies Record<SessionMark["type"], { icon: React.ComponentType<{ className?: string }>; word: string; className: string }>

const HATCH = "bg-[repeating-linear-gradient(135deg,var(--pt-ink-3)_0_1px,transparent_1px_4px)]"
const percent = (share: number) => `${share * 100}%`
const nameOf = (step?: SessionStep) => (step?.private ? "Private step" : step?.label)

type SessionTimelineProps = {
  steps: SessionStep[]
  axis: SessionAxis
  marks: SessionMark[]
  time: number
  playing: boolean
  onSeek: (time: number) => void
  onToggle: () => void
}

function SessionTimeline({ steps, axis, marks, time, playing, onSeek, onToggle }: SessionTimelineProps) {
  const [hover, setHover] = React.useState<number | null>(null)
  const share = toShare(axis, time)
  const waits = axis.pieces.filter((p) => p.wait)
  const step = stepAt(steps, time)
  const hoverTime = hover === null ? null : toTime(axis, hover)
  const hoverWait = hoverTime !== null && waits.find((w) => hoverTime >= w.from && hoverTime < w.to)

  // Longest waits first. A wait keeps its label only when the label has room beside the others.
  const labels: { at: number; seconds: number }[] = []
  for (const w of waits.toSorted((a, b) => b.to - b.from - (a.to - a.from))) {
    const at = (w.x + w.size / 2) / axis.size
    if (labels.every((label) => Math.abs(label.at - at) >= 0.13)) labels.push({ at, seconds: w.to - w.from })
  }

  return (
    // Time runs left to right in every script, as it does on a video.
    <div dir="ltr" className="flex min-w-0 flex-col">
      <div className="relative h-6">
        {marks.map((mark) => {
          const { icon: Icon, word, className } = MARKS[mark.type]
          const what = mark.type === "cost" && mark.step.cost ? `${nameOf(mark.step)}, ${formatCost(mark.step.cost)}` : nameOf(mark.step)
          return (
            <button
              key={mark.step.id}
              type="button"
              onClick={() => onSeek(mark.step.start)}
              title={`${word}: ${what}`}
              aria-label={`${word} at ${formatClock(mark.step.start)}, ${what}${mark.more ? `, and ${mark.more} more close by` : ""}`}
              className={cn("press absolute top-0 grid size-5 -translate-x-1/2 cursor-pointer place-items-center rounded-full outline-none after:absolute after:-inset-1 focus-visible:shadow-focus pointer-coarse:after:-inset-x-2 pointer-coarse:after:-top-4", className)}
              style={{ left: `clamp(10px, ${percent(toShare(axis, mark.step.start))}, calc(100% - 10px))` }}
            >
              <Icon className="size-3" />
            </button>
          )
        })}
        {hoverTime !== null && (
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-0 z-10 flex h-6 w-max max-w-56 -translate-x-1/2 items-center gap-1.5 rounded-full bg-primary px-2.5 text-meta font-medium text-primary-foreground"
            style={{ left: `clamp(6rem, ${percent(hover ?? 0)}, calc(100% - 6rem))` }}
          >
            <span className="tabular-nums">{formatClock(hoverTime)}</span>
            <span className="truncate">{hoverWait ? `${formatSpan(hoverWait.to - hoverWait.from)} of waiting` : nameOf(stepAt(steps, hoverTime))}</span>
          </span>
        )}
      </div>
      <div
        className="relative h-5 rounded-full has-focus-visible:shadow-focus"
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return
          const box = event.currentTarget.getBoundingClientRect()
          setHover(Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)))
        }}
        onPointerLeave={() => setHover(null)}
      >
        <div aria-hidden className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-full bg-rule">
          <span className="absolute inset-y-0 left-0 bg-foreground" style={{ width: percent(share) }} />
          {steps.map((s) =>
            s.status === "failed" ? (
              <span key={s.id} className="absolute inset-y-0 bg-destructive" style={{ left: percent(toShare(axis, s.start)), width: `max(4px, ${percent(toShare(axis, stepEnd(s)) - toShare(axis, s.start))})` }} />
            ) : null
          )}
          {steps.slice(1).map((s) => (
            <span key={s.id} className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-card" style={{ left: percent(toShare(axis, s.start)) }} />
          ))}
          {waits.map((w) => (
            <span key={w.from} className={cn("absolute inset-y-0 bg-card", w.to <= time && "opacity-90")} style={{ left: percent(w.x / axis.size), width: percent(w.size / axis.size) }}>
              <span className={cn("absolute inset-x-0.5 inset-y-0", HATCH)} />
            </span>
          ))}
        </div>
        <span aria-hidden className="absolute top-1/2 size-4 -translate-1/2 rounded-full bg-foreground shadow-[0_0_0_2px_var(--card)]" style={{ left: `clamp(8px, ${percent(share)}, calc(100% - 8px))` }} />
        <input
          type="range"
          min={0}
          max={200}
          step={1}
          value={share * 200}
          onChange={(event) => onSeek(toTime(axis, event.target.valueAsNumber / 200))}
          onKeyDown={(event) => {
            if (event.key !== " ") return
            event.preventDefault()
            onToggle()
          }}
          aria-label="Session time"
          // While it plays, only a new step changes the value text, so a screen reader is not told every second.
          aria-valuetext={playing ? `Playing, ${nameOf(step)}` : `${formatClock(time)} of ${formatClock(axis.end)}, ${nameOf(step)}`}
          className="absolute inset-0 m-0 h-full w-full cursor-pointer touch-none appearance-none bg-transparent opacity-0 pointer-coarse:-inset-y-3 pointer-coarse:h-11 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
        />
      </div>
      {labels.length > 0 && (
        <div aria-hidden className="relative mt-0.5 hidden h-4 @md/panel:block">
          {labels.map(({ at, seconds }) => (
            <span key={at} className="absolute top-0 -translate-x-1/2 text-meta font-medium whitespace-nowrap text-muted-foreground tabular-nums" style={{ left: `clamp(2.5rem, ${percent(at)}, calc(100% - 2.5rem))` }}>
              {formatSpan(seconds)} wait
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

export { MARKS, SessionTimeline, nameOf }
