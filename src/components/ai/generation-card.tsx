"use client"

// Ported from bencho blocks/generate (MIT, Lorenzo Cabra) into Tailwind and Poteto tokens.

import * as React from "react"
import { useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

type GenerationCardProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The finished image. It forms coarse to fine during a run. */
  src: string
  alt: string
  /** Drive the run yourself, 0 to 1. Leave out to let the card play a simulated run of `duration` seconds. */
  progress?: number
  /** Seconds a simulated run takes. */
  duration?: number
  onGenerate?: () => void
  onComplete?: () => void
  label?: string
  stroke?: boolean
}

type Knot = [number, number]

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, v: number) => {
  const u = clamp((v - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}

// The print's paper as a luminance. Contrast turns about it so the ground holds while the ink deepens.
const PAPER = 0.9
const HOLD = 650

// The count runs on an uneven curve of its own (quick start, stall, bursts, a crawl at the end) so it reads as work, not a timer.
const LINEAR: Knot[] = [
  [0, 0],
  [1, 1],
]
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const knots = (): Knot[] => [
  [0, 0],
  [rand(0.1, 0.16), rand(0.1, 0.16)],
  [rand(0.32, 0.38), rand(0.22, 0.3)],
  [rand(0.44, 0.49), rand(0.5, 0.6)],
  [rand(0.56, 0.61), rand(0.62, 0.68)],
  [rand(0.68, 0.72), rand(0.84, 0.88)],
  [1, 1],
]
const along = (ks: Knot[], t: number) => {
  for (let i = 1; i < ks.length; i++) {
    const [t0, v0] = ks[i - 1]
    const [t1, v1] = ks[i]
    if (t > t1) continue
    const u = clamp((t - t0) / (t1 - t0), 0, 1)
    return mix(v0, v1, mix(u, u * u * (3 - 2 * u), 0.5))
  }
  return 1
}

function GenerationCard({
  src,
  alt,
  progress,
  duration = 5,
  onGenerate,
  onComplete,
  label = "Generate",
  stroke = true,
  className,
  ...props
}: GenerationCardProps) {
  const reduce = useReducedMotion()
  const id = `pt-gen-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const controlled = progress !== undefined
  const [inner, setInner] = React.useState(1)
  const t = controlled ? clamp(progress, 0, 1) : inner
  const busy = t < 1
  const [made, setMade] = React.useState(controlled && t >= 1)
  const [held, setHeld] = React.useState(false)
  const raf = React.useRef(0)
  const hold = React.useRef(0)
  const [curve, setCurve] = React.useState<Knot[]>(LINEAR)
  const loading = busy || held
  // 99 at most until the run lands: the 100 belongs to the picture arriving.
  const pct = held ? 100 : Math.min(99, Math.floor((controlled ? t : along(curve, t)) * 100))

  // A run that reaches 1 lands the picture and holds the count at 100 for a beat, controlled or not.
  const [wasBusy, setWasBusy] = React.useState(busy)
  if (wasBusy !== busy) {
    setWasBusy(busy)
    if (!busy) {
      setMade(true)
      setHeld(true)
    }
  }

  const complete = React.useRef(onComplete)
  React.useEffect(() => {
    complete.current = onComplete
  })
  React.useEffect(() => {
    if (!held) return
    complete.current?.()
    hold.current = window.setTimeout(() => setHeld(false), HOLD)
    return () => clearTimeout(hold.current)
  }, [held])

  React.useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const generate = () => {
    if (loading) return
    onGenerate?.()
    if (controlled) return
    setCurve(knots())
    const total = reduce ? 400 : Math.max(2, duration) * 1000
    let t0 = 0
    const tick = (now: number) => {
      if (!t0) t0 = now
      const v = Math.min(1, (now - t0) / total)
      setInner(v)
      if (v < 1) raf.current = requestAnimationFrame(tick)
    }
    setInner(0)
    raf.current = requestAnimationFrame(tick)
  }

  // Three windows, large decisions first: masses, then form, then the grain last.
  const haze = smooth(0, 0.3, t)
  const form = smooth(0.1, 0.82, t)
  const grain = smooth(0.7, 1, t)
  const sd = mix(20, 1.6, 1 - Math.pow(1 - form, 2.2))
  const k = mix(2.4, 1, form)
  const warp = 16 * Math.pow(1 - smooth(0.05, 0.9, t), 1.5)
  const f = 0.006 + 0.0018 * Math.sin(t * 4.4)
  const cut = (PAPER - PAPER * k).toFixed(3)

  return (
    <div
      data-slot="generation-card"
      data-loading={loading || undefined}
      data-made={made || undefined}
      aria-busy={busy || undefined}
      className={cn(
        "group/gen relative isolate h-[330px] w-[270px] max-w-full overflow-hidden rounded-lg bg-card",
        stroke && "shadow-ring",
        className
      )}
      {...props}
    >
      {busy && (
        <>
          <svg aria-hidden className="absolute size-0">
            <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency={`${f.toFixed(4)} ${(f * 1.3).toFixed(4)}`} numOctaves={2} seed={7} result="n" />
              <feDisplacementMap in="SourceGraphic" in2="n" scale={warp.toFixed(2)} xChannelSelector="R" yChannelSelector="G" result="d" />
              <feGaussianBlur in="d" stdDeviation={sd.toFixed(2)} />
              <feComponentTransfer>
                <feFuncR type="linear" slope={k.toFixed(3)} intercept={cut} />
                <feFuncG type="linear" slope={k.toFixed(3)} intercept={cut} />
                <feFuncB type="linear" slope={k.toFixed(3)} intercept={cut} />
                {/* The blur pulls transparency in from the edges; opaque alpha keeps the corners from greying. */}
                <feFuncA type="table" tableValues="1 1" />
              </feComponentTransfer>
            </filter>
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full object-cover select-none motion-reduce:hidden"
            style={{ filter: `url(#${id})`, opacity: haze * mix(0.7, 1, form), scale: `${mix(1.04, 1, smooth(0, 0.9, t))}` }}
          />
        </>
      )}
      {(made || busy) && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          draggable={false}
          className={cn(
            "pointer-events-none absolute inset-0 size-full object-cover select-none",
            busy && "opacity-(--image-grain) blur-(--image-blur) motion-reduce:opacity-(--image-progress) motion-reduce:blur-none"
          )}
          style={busy ? {
            "--image-grain": grain,
            "--image-blur": `${mix(1.6, 0, grain).toFixed(2)}px`,
            "--image-progress": t,
          } as React.CSSProperties : undefined}
        />
      )}

      <Button
        variant="secondary"
        size="lg"
        onClick={generate}
        disabled={loading}
        tabIndex={loading ? -1 : 0}
        className={cn(
          "absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-[opacity,scale,background-color] duration-[220ms] hover:scale-[0.97] disabled:opacity-0",
          "group-data-loading/gen:scale-[0.9] group-data-loading/gen:opacity-0",
          // Made: out of the way until the pointer is on the picture, and solid card over the print. Always there on touch.
          "group-data-made/gen:not-group-data-loading/gen:bg-card group-data-made/gen:not-group-data-loading/gen:opacity-0 group-data-made/gen:not-group-data-loading/gen:group-hover/gen:opacity-100 group-data-made/gen:not-group-data-loading/gen:focus-visible:opacity-100 group-data-made/gen:not-group-data-loading/gen:pointer-coarse:opacity-100",
          "motion-reduce:duration-[160ms] motion-reduce:hover:scale-100"
        )}
      >
        {label}
      </Button>

      <span
        role="status"
        aria-live="off"
        className="glass pointer-events-none absolute bottom-2.5 left-2.5 z-10 grid h-[22px] translate-y-1 place-items-center rounded-full px-2 text-meta font-medium text-foreground tabular-nums opacity-0 transition-[opacity,translate] duration-[220ms] group-data-loading/gen:translate-y-0 group-data-loading/gen:opacity-100 motion-reduce:translate-y-0 motion-reduce:duration-[160ms]"
      >
        {pct}%
      </span>
    </div>
  )
}

export { GenerationCard }
export type { GenerationCardProps }
