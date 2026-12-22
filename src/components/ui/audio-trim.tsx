"use client"

import * as React from "react"
import { AudioLinesIcon, PauseIcon, PlayIcon, ScissorsIcon, VolumeXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/** Start and end in seconds. */
type TrimRange = [start: number, end: number]

type AudioTrimProps = Omit<React.ComponentProps<"div">, "defaultValue"> & {
  /** Loudness from 0 to 1, evenly spaced over the recording. Any number of them. Leave out while decoding. */
  peaks?: number[]
  /** Seconds. */
  duration: number
  value?: TrimRange
  defaultValue?: TrimRange
  onValueChange?: (value: TrimRange) => void
  /** Shortest and longest part, in seconds. */
  min?: number
  max?: number
  playing?: boolean
  /** Where playback is, in seconds. */
  time?: number
  /** Asked to play the kept part, or to stop. Also called with false when `time` reaches the end of it. */
  onPlayingChange?: (playing: boolean) => void
  /** The recording could not be read. */
  failed?: boolean
  /** The way forward when it failed or holds no sound. */
  onRetry?: () => void
  /** Buttons that use the result, such as Send. */
  children?: React.ReactNode
}

const BARS = 128
const QUIET = 0.05
const EDGE = 0.1

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const tenth = (seconds: number) => Math.round(seconds * 10) / 10

function clock(seconds: number) {
  const tenths = Math.round(seconds * 10)
  return `${Math.floor(tenths / 600)}:${String(Math.floor((tenths % 600) / 10)).padStart(2, "0")}.${tenths % 10}`
}

const inWords = (seconds: number) => `${tenth(seconds)} ${tenth(seconds) === 1 ? "second" : "seconds"}`

// Each bar is the loudest peak it covers.
function resample(peaks: number[]) {
  return Array.from({ length: BARS }, (_, i) => {
    const from = Math.floor((i * peaks.length) / BARS)
    const to = Math.max(from + 1, Math.floor(((i + 1) * peaks.length) / BARS))
    return peaks.slice(from, to).reduce((most, peak) => Math.max(most, peak), 0)
  })
}

// From just before the first sound to just after the last.
function soundIn(peaks: number[], duration: number): TrimRange | null {
  const first = peaks.findIndex((peak) => peak > QUIET)
  if (first < 0) return null
  const last = peaks.findLastIndex((peak) => peak > QUIET)
  return [tenth(Math.max(0, (first / peaks.length) * duration - EDGE)), tenth(Math.min(duration, ((last + 1) / peaks.length) * duration + EDGE))]
}

function AudioTrim({ peaks, duration, value, defaultValue, onValueChange, min = 0.5, max = Infinity, playing = false, time, onPlayingChange, failed = false, onRetry, children, className, ...props }: AudioTrimProps) {
  const [drag, setDrag] = React.useState<{ part: "start" | "end" | "both"; x: number; from: TrimRange } | null>(null)
  const shortest = Math.min(min, duration)
  const longest = Math.min(max, duration)
  const [state, setState] = React.useState<TrimRange>(defaultValue ?? [0, longest])
  const [limit, setLimit] = React.useState<"min" | "max" | null>(null)
  const [start, end] = value ?? state

  const bars = React.useMemo(() => peaks && resample(peaks), [peaks])
  const sound = React.useMemo(() => (peaks ? soundIn(peaks, duration) : null), [peaks, duration])
  const phase = failed ? "failed" : !peaks ? "decoding" : !sound ? "silent" : "ready"
  const ready = phase === "ready"
  const percent = (seconds: number) => `${duration ? (seconds / duration) * 100 : 0}%`

  const set = (next: TrimRange) => {
    if (next[0] === start && next[1] === end) return
    setState(next)
    onValueChange?.(next)
  }
  const moveStart = (to: number) => {
    setLimit(to > end - shortest ? "min" : to < end - longest ? "max" : null)
    set([clamp(tenth(to), Math.max(0, tenth(end - longest)), Math.max(0, tenth(end - shortest))), end])
  }
  const moveEnd = (to: number) => {
    setLimit(to < start + shortest ? "min" : to > start + longest && start + longest < duration ? "max" : null)
    set([start, clamp(tenth(to), Math.min(duration, tenth(start + shortest)), Math.min(duration, tenth(start + longest)))])
  }

  // Cut the silence at both ends, inside the part already chosen.
  const tight: TrimRange | null = sound && [Math.max(start, sound[0]), Math.min(end, sound[1])]
  const canTighten = tight && tight[1] - tight[0] >= shortest && end - start - (tight[1] - tight[0]) >= 0.3

  const finish = React.useEffectEvent(() => onPlayingChange?.(false))
  const over = playing && time !== undefined && time >= end
  React.useEffect(() => {
    if (over) finish()
  }, [over])

  const dragProps = (part: "start" | "end" | "both") => ({
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0 || !ready) return
      event.stopPropagation()
      event.currentTarget.setPointerCapture(event.pointerId)
      setDrag({ part, x: event.clientX, from: [start, end] })
    },
    onPointerMove: (event: React.PointerEvent) => {
      if (drag?.part !== part) return
      const by = ((event.clientX - drag.x) / event.currentTarget.parentElement!.clientWidth) * duration
      if (part === "start") return moveStart(drag.from[0] + by)
      if (part === "end") return moveEnd(drag.from[1] + by)
      const length = drag.from[1] - drag.from[0]
      const from = clamp(tenth(drag.from[0] + by), 0, duration - length)
      set([from, from + length])
    },
    onPointerUp: () => { setDrag(null); setLimit(null) },
    onPointerCancel: () => { setDrag(null); setLimit(null) },
  })

  const handle = (part: "start" | "end") => {
    const at = part === "start" ? start : end
    const move = part === "start" ? moveStart : moveEnd
    const [low, high] = part === "start" ? [Math.max(0, end - longest), end - shortest] : [start + shortest, Math.min(duration, start + longest)]
    return (
      <div
        role="slider"
        tabIndex={ready ? 0 : -1}
        aria-disabled={!ready || undefined}
        aria-label={part === "start" ? "Start" : "End"}
        aria-valuemin={tenth(low)}
        aria-valuemax={tenth(high)}
        aria-valuenow={tenth(at)}
        aria-valuetext={inWords(at)}
        data-slot={`audio-trim-${part}`}
        {...dragProps(part)}
        onBlur={() => setLimit(null)}
        onKeyDown={(event) => {
          const step = event.shiftKey ? 1 : 0.1
          const next = { ArrowLeft: at - step, ArrowDown: at - step, ArrowRight: at + step, ArrowUp: at + step, PageDown: at - 1, PageUp: at + 1, Home: low, End: high }[event.key]
          if (next !== undefined) {
            event.preventDefault()
            move(next)
          } else if (event.key === " " && onPlayingChange) {
            event.preventDefault()
            onPlayingChange(!playing)
          }
        }}
        style={{ left: percent(at) }}
        className={cn(
          "absolute inset-y-0 z-10 flex w-4 cursor-ew-resize touch-none items-center justify-center bg-primary outline-none after:absolute after:inset-y-0 focus-visible:z-20 focus-visible:shadow-focus",
          // The inner edge of the handle is the exact time, so the handle stands outside the part it keeps.
          part === "start" ? "-translate-x-full rounded-l-sm after:-left-5 after:right-0 pointer-coarse:after:-right-2" : "rounded-r-sm after:-right-5 after:left-0 pointer-coarse:after:-left-2"
        )}
      >
        <span aria-hidden className="h-5 w-0.5 rounded-full bg-primary-foreground opacity-60" />
      </div>
    )
  }

  const messages = {
    decoding: { icon: <Spinner aria-hidden role="presentation" />, text: "Reading the recording" },
    failed: { icon: <AudioLinesIcon aria-hidden className="size-4 text-destructive" />, text: "This recording could not be read" },
    silent: { icon: <VolumeXIcon aria-hidden className="size-4 text-ink-3" />, text: "No sound in this recording" },
  }

  return (
    <div data-slot="audio-trim" data-phase={phase} className={cn("@container w-full rounded-lg bg-card p-3 shadow-ring", className)} {...props}>
      <div dir="ltr" className="relative h-[72px] overflow-clip rounded-sm bg-wash-faint px-4 [overflow-clip-margin:4px]">
        <div className="relative h-full">
          <div aria-hidden className={cn("flex h-full items-center justify-between", !ready && "opacity-0")}>
            {(bars ?? Array<number>(BARS).fill(0)).map((peak, i) => {
              const at = ((i + 0.5) / BARS) * duration
              return (
                <i
                  key={i}
                  className={cn("w-[3px] shrink-0 rounded-dot bg-foreground @max-md:even:hidden", (at < start || at > end) && "opacity-[0.22]")}
                  style={{ height: `${Math.round(6 + clamp(peak, 0, 1) * 72)}%` }}
                />
              )
            })}
          </div>
          {ready && (
            <>
              <div
                {...dragProps("both")}
                style={{ left: percent(start), width: percent(end - start) }}
                className={cn("absolute inset-y-0 border-y-2 border-primary", end - start < duration && "cursor-grab touch-none active:cursor-grabbing")}
              />
              {time !== undefined && time > start && time < end && (
                <span aria-hidden style={{ left: percent(time) }} className="pointer-events-none absolute inset-y-0.5 w-0.5 -translate-x-1/2 bg-pick" />
              )}
              {handle("start")}
              {handle("end")}
            </>
          )}
        </div>
        {phase !== "ready" && (
          <div role="status" className="absolute inset-0 flex items-center justify-center gap-2 px-4 text-ui font-medium">
            {messages[phase].icon}
            <span className="truncate">{messages[phase].text}</span>
          </div>
        )}
      </div>

      <div dir="ltr" className={cn("flex min-h-8 items-center justify-between gap-2 px-1 pt-2 text-caption font-medium text-muted-foreground", !ready && "opacity-50")}>
        <span>Start <span className="text-foreground tabular-nums">{ready ? clock(start) : "0:00.0"}</span></span>
        {canTighten && (
          <Button size="xs" variant="ghost" onClick={() => set(tight)}>
            <ScissorsIcon aria-hidden data-icon="inline-start" />
            Cut silence
          </Button>
        )}
        <span>End <span className="text-foreground tabular-nums">{ready ? clock(end) : clock(duration)}</span></span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 pt-2.5">
        {onPlayingChange && (
          <Button size="icon" aria-label={playing ? "Pause" : "Play the kept part"} disabled={!ready} onClick={() => onPlayingChange(!playing)}>
            {playing ? <PauseIcon aria-hidden className="fill-current" /> : <PlayIcon aria-hidden className="translate-x-px fill-current" />}
          </Button>
        )}
        <div className="min-w-max flex-1">
          <p className="text-label font-medium tabular-nums">{ready ? `${clock(end - start)} kept` : phase === "decoding" ? "One moment" : "Nothing to trim"}</p>
          <p role="status" className="text-caption text-muted-foreground tabular-nums">
            {limit === "min" ? `Shortest is ${inWords(shortest)}` : limit === "max" ? `Longest is ${inWords(longest)}` : duration > 0 ? `of ${clock(duration)}` : "No length yet"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(phase === "failed" || phase === "silent") && onRetry && (
            <Button size="sm" variant="secondary" onClick={onRetry}>{phase === "failed" ? "Try again" : "Record again"}</Button>
          )}
          {ready && children}
        </div>
      </div>
    </div>
  )
}

export { AudioTrim }
export type { AudioTrimProps, TrimRange }
