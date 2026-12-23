"use client"

// Ported from bencho blocks/voice-note (MIT, Lorenzo Cabra) into Tailwind and Poteto tokens.

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { MicOffIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

type VoicePhase = "idle" | "rec" | "cancel" | "clip"

type VoiceClip = {
  /** One level per 70ms sample, 0 to 1. */
  levels: number[]
  /** Milliseconds recorded. */
  duration: number
}

type VoiceProblem = "blocked" | "missing"

type VoiceDevice = { id: string; label: string }

const PROBLEMS: Record<VoiceProblem, { title: string; help: string }> = {
  blocked: { title: "Microphone blocked", help: "Open the site settings beside the web address, allow the microphone, then try again." },
  missing: { title: "No microphone", help: "Connect a microphone or a headset, then try again." },
}

type VoiceInputProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Current input level, 0 to 1, sampled every 70ms. Wire it to an AnalyserNode. Defaults to a speech-shaped stand-in. */
  getLevel?: () => number
  /** Keep the recording as a playable clip. Turn off to hand it over (to transcribe) and close. */
  playback?: boolean
  onRecord?: (clip: VoiceClip) => void
  /** Called when a recording is slid away, escaped, or a clip is discarded. */
  onDiscard?: () => void
  bars?: number
  label?: string
  /** Milliseconds before recording stops on its own. */
  maxDuration?: number
  stroke?: boolean
  /** Takes the place of the pill when it cannot record. NotAllowedError is blocked, NotFoundError is missing. */
  problem?: VoiceProblem | null
  /** Replaces the help under the problem, for steps that fit one browser or app. */
  problemHelp?: React.ReactNode
  /** Ask for the microphone again. */
  onRetry?: () => void
  /** Two or more microphones show a choice under the pill. */
  devices?: VoiceDevice[]
  device?: string
  onDeviceChange?: (id: string) => void
}

const IDLE_W = 216
const OPEN_W = 300
const SAMPLE = 70
const CANCEL = 90
const MIN_MS = 500

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

// Speech, roughly: syllables inside phrases, with pauses between.
function standIn(t: number) {
  const syllable = Math.abs(Math.sin(t * 6.1) * Math.sin(t * 1.9 + 0.7))
  const phrase = Math.sin(t * 0.9 + 0.4) > -0.55 ? 1 : 0.1
  return Math.min(1, 0.06 + syllable * phrase * (0.5 + Math.random() * 0.5))
}

// n bars from any number of samples, each the loudest sample it covers.
function resample(src: number[], n: number) {
  if (!src.length) return Array<number>(n).fill(0)
  return Array.from({ length: n }, (_, i) => {
    const a = Math.floor((i * src.length) / n)
    const b = Math.max(a + 1, Math.floor(((i + 1) * src.length) / n))
    let m = 0
    for (let k = a; k < b && k < src.length; k++) m = Math.max(m, src[k])
    return m
  })
}

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

// Play and pause as the same two quadrilaterals, so one morphs into the other.
const PLAY = [[7, 4, 13, 7.6, 13, 16.4, 7, 20], [13, 7.6, 19, 12, 19, 12, 13, 16.4]]
const PAUSE = [[7, 5, 10.5, 5, 10.5, 19, 7, 19], [13.5, 5, 17, 5, 17, 19, 13.5, 19]]

function PlayMark({ on }: { on: boolean }) {
  const reduce = useReducedMotion()
  const [t, setT] = React.useState(on ? 1 : 0)
  const now = React.useRef(t)
  React.useEffect(() => {
    now.current = t
  })
  React.useEffect(() => {
    if (reduce) return
    const from = now.current
    const to = on ? 1 : 0
    const start = performance.now()
    let raf = 0
    const step = (ts: number) => {
      const u = Math.min(1, (ts - start) / 220)
      setT(from + (to - from) * (1 - Math.pow(1 - u, 4)))
      if (u < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [on, reduce])
  // Reduced motion snaps to the end state during render instead of animating.
  const shown = reduce ? (on ? 1 : 0) : t
  const d = PLAY.map((q, k) => {
    const p = q.map((v, i) => (v + (PAUSE[k][i] - v) * shown).toFixed(2))
    return `M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}L${p[6]} ${p[7]}Z`
  }).join("")
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path d={d} fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

function MicMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
      <rect x="8.5" y="2" width="7" height="12.5" rx="3.5" fill="currentColor" stroke="none" />
      <path d="M5 11.5a7 7 0 0 0 14 0" />
      <path d="M12 18.5V22" />
    </svg>
  )
}

const fadeIn =
  "absolute inset-0 flex items-center whitespace-nowrap transition-opacity duration-[240ms] delay-[80ms] starting:opacity-0 motion-reduce:delay-0 motion-reduce:duration-[160ms]"

function VoiceInput({
  getLevel,
  playback = true,
  onRecord,
  onDiscard,
  bars = 28,
  label = "Hold to record",
  maxDuration = 30000,
  stroke = true,
  problem,
  problemHelp,
  onRetry,
  devices = [],
  device,
  onDeviceChange,
  className,
  ...props
}: VoiceInputProps) {
  const pill = React.useRef<HTMLDivElement>(null)
  const retried = React.useRef(false)
  React.useEffect(() => {
    if (problem || !retried.current) return
    retried.current = false
    pill.current?.focus({ preventScroll: true })
  }, [problem])
  const [phase, setPhase] = React.useState<VoicePhase>("idle")
  const [levels, setLevels] = React.useState<number[]>([])
  const [sampled, setSampled] = React.useState(0)
  const [ms, setMs] = React.useState(0)
  const [clip, setClip] = React.useState<VoiceClip | null>(null)
  const [playing, setPlaying] = React.useState(false)
  const [pull, setPull] = React.useState(0)

  const ph = React.useRef<VoicePhase>("idle")
  const pullRef = React.useRef(0)
  const raw = React.useRef<number[]>([])
  const t0 = React.useRef(0)
  const timer = React.useRef(0)
  const later = React.useRef(0)
  const x0 = React.useRef(0)
  const wave = React.useRef<HTMLSpanElement>(null)
  const time = React.useRef<HTMLSpanElement>(null)
  const prog = React.useRef(0)
  const praf = React.useRef(0)
  const scrub = React.useRef(false)

  const n = Math.round(clamp(bars, 12, 48))

  const go = (next: VoicePhase) => {
    ph.current = next
    setPhase(next)
  }

  const setPullTo = (p: number) => {
    pullRef.current = p
    setPull(p)
  }

  React.useEffect(
    () => () => {
      clearInterval(timer.current)
      clearTimeout(later.current)
      cancelAnimationFrame(praf.current)
    },
    []
  )

  const paintProg = (duration: number) => {
    const p = prog.current
    wave.current?.style.setProperty("--prog", p.toFixed(4))
    wave.current?.setAttribute("aria-valuenow", String(Math.round((p * duration) / 1000)))
    if (time.current) time.current.textContent = fmt(p > 0 && p < 1 ? p * duration : duration)
  }

  const stopPlay = () => {
    cancelAnimationFrame(praf.current)
    praf.current = 0
    setPlaying(false)
  }

  // The bars drain, then the pill closes back to idle.
  const close = () => {
    go("cancel")
    clearTimeout(later.current)
    later.current = window.setTimeout(() => {
      setClip(null)
      setPullTo(0)
      go("idle")
    }, 360)
  }

  const end = (cancel: boolean) => {
    if (ph.current !== "rec") return
    clearInterval(timer.current)
    const took = performance.now() - t0.current
    if (cancel || took < MIN_MS) {
      if (cancel) onDiscard?.()
      close()
      return
    }
    const recorded = { levels: raw.current.slice(), duration: took }
    onRecord?.(recorded)
    if (!playback) {
      close()
      return
    }
    prog.current = 0
    setClip(recorded)
    setPullTo(0)
    go("clip")
  }

  const begin = () => {
    if (ph.current !== "idle") return
    raw.current = []
    setLevels([])
    setSampled(0)
    setMs(0)
    setPullTo(0)
    t0.current = performance.now()
    go("rec")
    clearInterval(timer.current)
    timer.current = window.setInterval(() => {
      const took = performance.now() - t0.current
      raw.current.push(clamp(getLevel ? getLevel() : standIn(took / 1000), 0, 1))
      setLevels(raw.current.slice(-n))
      setSampled(raw.current.length)
      setMs(took)
      if (took >= maxDuration) end(false)
    }, SAMPLE)
  }

  const toggle = () => {
    if (!clip) return
    if (praf.current) {
      stopPlay()
      return
    }
    if (prog.current >= 1) prog.current = 0
    setPlaying(true)
    let prev = performance.now()
    const step = (ts: number) => {
      if (!scrub.current) prog.current = Math.min(1, prog.current + (ts - prev) / clip.duration)
      prev = ts
      paintProg(clip.duration)
      if (prog.current >= 1) {
        stopPlay()
        return
      }
      praf.current = requestAnimationFrame(step)
    }
    praf.current = requestAnimationFrame(step)
  }

  const seek = (clientX: number) => {
    const el = wave.current
    if (!el || !clip) return
    const box = el.getBoundingClientRect()
    prog.current = clamp((clientX - box.left) / box.width, 0, 1)
    paintProg(clip.duration)
  }

  const bar = (v: number, i: number, key: string | number, grow: boolean) => (
    <i
      key={key}
      data-bar
      className={cn(
        "block w-[3px] flex-none rounded-dot bg-current",
        grow
          ? "[transition:height_160ms_linear,scale_200ms_var(--pt-ease-pop)] starting:scale-y-20 motion-reduce:transition-none"
          : "transition-none"
      )}
      style={{ height: `${4 + clamp(v * 1.12, 0, 1) * 28}px`, "--i": i } as React.CSSProperties}
    />
  )

  // Recording: the last n samples, newest on the right, resting dots before them.
  const recBars = () => {
    const start = sampled - levels.length
    const out = []
    for (let j = 0; j < n; j++) {
      const k = levels.length - n + j
      out.push(k >= 0 ? bar(levels[k], j, start + k, true) : bar(0, j, `e${j}`, false))
    }
    return out
  }

  const armed = pull >= 1
  const open = phase !== "idle"
  const recording = phase === "rec" || (phase === "cancel" && !clip)
  const showClip = clip && (phase === "clip" || phase === "cancel")
  const pressable = phase === "idle" || phase === "rec"

  if (problem && phase === "idle") {
    const { title, help } = PROBLEMS[problem]
    return (
      <div data-slot="voice-input" data-problem={problem} className={cn("flex w-[300px] max-w-full flex-col items-center gap-2.5", className)} {...props}>
        <div className={cn("flex h-14 w-full items-center gap-2.5 rounded-full bg-card pr-2.5 pl-5 text-label font-medium text-foreground", stroke && "shadow-ring-inset")}>
          <MicOffIcon aria-hidden className="size-[18px] shrink-0 text-ink-3" />
          <p role="alert" className="min-w-0 flex-1">
            {title}
          </p>
          {onRetry && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                retried.current = true
                onRetry()
              }}
            >
              Try again
            </Button>
          )}
        </div>
        <p className="px-2 text-center text-ui text-balance text-muted-foreground">{problemHelp ?? help}</p>
      </div>
    )
  }

  const hint = (
    <span
      aria-hidden
      data-on={phase === "rec" || undefined}
      data-armed={(phase === "rec" && armed) || undefined}
      className="pointer-events-none h-[17px] text-ui text-ink-3 opacity-0 transition-opacity duration-[220ms] data-on:not-data-armed:opacity-[calc(1-var(--pull))] data-armed:text-destructive data-armed:opacity-100"
      style={{ "--pull": pull.toFixed(3) } as React.CSSProperties}
    >
      {phase === "rec" && armed ? "Release to cancel" : "\u2039 Slide to cancel"}
    </span>
  )

  return (
    <div data-slot="voice-input" className={cn("flex w-[300px] max-w-full flex-col items-center gap-2.5", className)} {...props}>
      <div
        ref={pill}
        data-phase={phase}
        role={pressable ? "button" : "group"}
        tabIndex={pressable ? 0 : -1}
        aria-label={
          phase === "rec" ? "Recording. Release to keep, Escape to discard." : phase === "idle" ? label : "Voice clip"
        }
        className={cn(
          "group/voice relative h-14 max-w-full cursor-pointer touch-none overflow-hidden rounded-full bg-card text-title font-medium text-foreground outline-none select-none [-webkit-tap-highlight-color:transparent]",
          "[transition:width_420ms_cubic-bezier(0.3,1.28,0.4,1),scale_220ms_var(--pt-ease-out),box-shadow_160ms_ease] motion-reduce:[transition:width_1ms,box-shadow_160ms_ease]",
          "focus-visible:shadow-focus data-[phase=clip]:cursor-default",
          pressable && "motion-safe:active:scale-[0.97]",
          stroke && "shadow-ring-inset"
        )}
        style={{ width: open ? OPEN_W : IDLE_W, "--pull": pull.toFixed(3) } as React.CSSProperties}
        onPointerDown={(event) => {
          if (ph.current !== "idle") return
          try {
            event.currentTarget.setPointerCapture(event.pointerId)
          } catch {}
          x0.current = event.clientX
          begin()
        }}
        onPointerMove={(event) => {
          if (ph.current !== "rec") return
          setPullTo(clamp((x0.current - event.clientX) / CANCEL, 0, 1))
        }}
        onPointerUp={(event) => {
          try {
            event.currentTarget.releasePointerCapture(event.pointerId)
          } catch {}
          end(pullRef.current >= 1)
        }}
        onPointerCancel={() => end(false)}
        onKeyDown={(event) => {
          if ((event.key === " " || event.key === "Enter") && !event.repeat && ph.current === "idle") {
            event.preventDefault()
            begin()
          } else if (event.key === "Escape" && ph.current === "rec") {
            end(true)
          }
        }}
        onKeyUp={(event) => {
          // Only while recording: the clip's own buttons act on keyup and this would swallow it.
          if ((event.key === " " || event.key === "Enter") && ph.current === "rec") {
            event.preventDefault()
            end(false)
          }
        }}
        onBlur={() => {
          if (ph.current === "rec") end(false)
        }}
        onContextMenu={(event) => event.preventDefault()}
      >
        {phase === "idle" && (
          <span key="idle" className={cn(fadeIn, "justify-center gap-2.5")}>
            <MicMark />
            {label}
          </span>
        )}

        {recording && (
          <span
            key="rec"
            className={cn(fadeIn, "gap-3 px-6 opacity-[calc(1-var(--pull)*0.55)]")}
            style={{ translate: `${-pull * CANCEL * 0.5}px 0` }}
          >
            <span
              aria-hidden
              className="size-[9px] flex-none animate-blink rounded-full bg-destructive opacity-[max(0,calc(1-var(--pull)*1.6))] group-data-[phase=cancel]/voice:opacity-0 motion-reduce:animate-none"
            />
            <span className="min-w-[38px] tabular-nums opacity-[max(0,calc(1-var(--pull)*1.6))] group-data-[phase=cancel]/voice:opacity-0">
              {fmt(ms)}
            </span>
            <span
              aria-hidden
              className="flex h-8 flex-1 items-center justify-between opacity-[calc(1-var(--pull)*0.7)] group-data-[phase=cancel]/voice:[&_[data-bar]]:scale-y-0 group-data-[phase=cancel]/voice:[&_[data-bar]]:opacity-0 group-data-[phase=cancel]/voice:[&_[data-bar]]:[transition:scale_220ms_var(--pt-ease-drain),opacity_220ms_ease]"
            >
              {recBars()}
            </span>
          </span>
        )}

        {recording && (
          <span
            aria-hidden
            data-on={armed || undefined}
            className="pointer-events-none absolute top-1/2 left-3.5 -mt-3.5 grid size-7 scale-[0.4] place-items-center rounded-full bg-destructive text-white opacity-0 transition-[opacity,scale] duration-[160ms] data-on:scale-100 data-on:opacity-100 data-on:[transition:opacity_160ms_ease,scale_420ms_var(--pt-ease-pop)] group-data-[phase=cancel]/voice:scale-[0.6] group-data-[phase=cancel]/voice:opacity-0"
          >
            <XIcon className="size-4" />
          </span>
        )}

        {showClip && (
          <span key="clip" className={cn(fadeIn, "gap-3 pr-3 pl-1.5")}>
            <Button
              type="button"
              size="icon-lg"
              aria-label={playing ? "Pause" : "Play"}
              onClick={toggle}
              className="size-11 group-data-[phase=cancel]/voice:opacity-0"
            >
              <PlayMark on={playing} />
            </Button>
            <span
              ref={wave}
              role="slider"
              tabIndex={0}
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={Math.round(clip.duration / 1000)}
              aria-valuenow={0}
              className="flex h-8 flex-1 cursor-ew-resize items-center justify-between rounded-xs outline-none focus-visible:shadow-focus group-data-[phase=cancel]/voice:[&_[data-bar]]:scale-y-0 group-data-[phase=cancel]/voice:[&_[data-bar]]:opacity-0 group-data-[phase=cancel]/voice:[&_[data-bar]]:[transition:scale_220ms_var(--pt-ease-drain),opacity_220ms_ease] [&_[data-bar]]:opacity-[clamp(0.3,calc((var(--prog)*var(--n)-var(--i))*99),1)]"
              // --prog starts at 0 and paintProg owns it after mount, like aria-valuenow.
              style={{ "--n": n, "--prog": 0 } as React.CSSProperties}
              onPointerDown={(event) => {
                try {
                  event.currentTarget.setPointerCapture(event.pointerId)
                } catch {}
                scrub.current = true
                seek(event.clientX)
              }}
              onPointerMove={(event) => {
                if (scrub.current) seek(event.clientX)
              }}
              onPointerUp={(event) => {
                try {
                  event.currentTarget.releasePointerCapture(event.pointerId)
                } catch {}
                scrub.current = false
              }}
              onPointerCancel={() => {
                scrub.current = false
              }}
              onKeyDown={(event) => {
                const stepBy = event.key === "ArrowRight" ? 0.05 : event.key === "ArrowLeft" ? -0.05 : 0
                if (!stepBy) return
                event.preventDefault()
                prog.current = clamp(prog.current + stepBy, 0, 1)
                paintProg(clip.duration)
              }}
            >
              {resample(clip.levels, n).map((v, i) => bar(v, i, i, false))}
            </span>
            <span ref={time} className="min-w-[38px] text-ink-64 tabular-nums group-data-[phase=cancel]/voice:opacity-0">
              {fmt(clip.duration)}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Discard"
              onClick={() => {
                stopPlay()
                onDiscard?.()
                close()
              }}
              className="size-8 text-ink-3 hover:text-foreground group-data-[phase=cancel]/voice:opacity-0 [&_svg:not([class*='size-'])]:size-[18px]"
            >
              <XIcon />
            </Button>
          </span>
        )}
      </div>
      {devices.length > 1 ? (
        <div className="grid max-w-full place-items-center *:col-start-1 *:row-start-1">
          {hint}
          <div inert={open} className={cn("max-w-full min-w-0 transition-opacity duration-[160ms]", open && "opacity-0")}>
            <NativeSelect
              size="sm"
              aria-label="Microphone"
              value={device}
              onChange={(event) => onDeviceChange?.(event.target.value)}
              className="text-muted-foreground [&_select]:field-sizing-content [&_select]:truncate [&_select]:rounded-full [&_select]:font-medium [&_select]:text-ink-64 [&_select]:shadow-none"
            >
              {devices.map((item) => (
                <NativeSelectOption key={item.id} value={item.id}>
                  {item.label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </div>
        </div>
      ) : (
        hint
      )}
    </div>
  )
}

export { VoiceInput }
export type { VoiceInputProps, VoiceClip, VoicePhase, VoiceProblem, VoiceDevice }
