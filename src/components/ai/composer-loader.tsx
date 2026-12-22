"use client"

// Ported from BoardUI components/application/composer-loader (MIT, Mertcan Dundar Esmergul) into Poteto tokens.

import * as React from "react"
import { cn } from "@/lib/utils"

type ComposerLoaderTone = "ink" | "spectrum"

type ComposerLoaderProps = React.ComponentProps<"div"> & {
  /** Shows the light. Fades in and out over 450ms. */
  active?: boolean
  tone?: ComposerLoaderTone
  /** Seconds per lap. */
  speed?: number
  /** Share of the rim the band covers, in degrees of 360. */
  arc?: number
  /** Corner radius of the wrapped surface, px. Clamped to a full pill. */
  radius?: number
  /** Width of the crisp line, px. The glow scales with it. */
  line?: number
  /** How far the bloom bleeds inward from the rim, px. */
  bloom?: number
}

const SPECTRUM = ["--chart-1", "--chart-2", "--chart-3", "--chart-4", "--chart-5"]

function ComposerLoader({
  active = true,
  tone = "ink",
  speed = 4.5,
  arc = 120,
  radius = 28,
  line = 2.5,
  bloom = 16,
  className,
  children,
  ...props
}: ComposerLoaderProps) {
  const id = `pt-cl-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const clipRef = React.useRef<HTMLSpanElement>(null)
  const [box, setBox] = React.useState({ w: 560, h: 52 })

  React.useEffect(() => {
    const el = clipRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setBox({ w: Math.max(1, el.clientWidth), h: Math.max(1, el.clientHeight) }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const band = (arc / 360) * 100
  const corner = Math.min(radius, box.w / 2, box.h / 2)
  // pathLength is 100, so convert px to path units to pull each soft layer's head behind the crisp tip.
  const perimeter = Math.max(1, 2 * (box.w + box.h) - 8 * corner + 2 * Math.PI * corner)
  const units = (px: number) => (px * 100) / perimeter
  const spectrum = tone === "spectrum"
  const paint = spectrum ? `url(#${id}-g)` : "var(--foreground)"

  const layer = (width: number, blur: number, opacity: number, length: number, backPx: number) => {
    const phase = length - band + units(backPx)
    return (
      <rect
        width={box.w}
        height={box.h}
        rx={corner}
        pathLength={100}
        fill="none"
        stroke={paint}
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={`${length} ${100 - length}`}
        strokeDashoffset={phase}
        // SVG filters, not CSS blur: WebKit ignores CSS filters on individual SVG elements.
        filter={`url(#${id}-b${blur})`}
        opacity={opacity}
      >
        <animate attributeName="stroke-dashoffset" from={phase} to={phase - 100} dur={`${speed}s`} repeatCount="indefinite" />
      </rect>
    )
  }

  return (
    <div data-slot="composer-loader" data-active={active || undefined} aria-busy={active || undefined} className={cn("relative isolate", className)} {...props}>
      <div className="relative">{children}</div>
      {/* Blended, so the light tints the slab and leaves solid ink, like the stop button, its own colour. */}
      <span
        ref={clipRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-0 mix-blend-multiply transition-opacity duration-[450ms] ease-out-soft data-active:opacity-100 motion-reduce:duration-[160ms] dark:mix-blend-screen"
        data-active={active || undefined}
        style={{ borderRadius: radius }}
      >
        <svg width="100%" height="100%" viewBox={`0 0 ${box.w} ${box.h}`} preserveAspectRatio="none" className="block">
          <rect
            x={0.75}
            y={0.75}
            width={box.w - 1.5}
            height={box.h - 1.5}
            rx={Math.max(corner - 0.75, 0)}
            fill="none"
            strokeWidth={1.5}
            className="hidden stroke-rule motion-reduce:block"
          />
          <g opacity={spectrum ? 0.75 : 0.36} className="motion-reduce:hidden">
            <defs>
              <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="0">
                {SPECTRUM.map((token, index) => (
                  <stop key={token} offset={`${(index / (SPECTRUM.length - 1)) * 100}%`} style={{ stopColor: `var(${token})` }} />
                ))}
              </linearGradient>
              {[14, 6, 1].map((blur) => (
                <filter key={blur} id={`${id}-b${blur}`} x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation={blur === 1 ? 0.5 : blur} />
                </filter>
              ))}
            </defs>
            {bloom > 0 && layer(bloom * 2, 14, spectrum ? 0.4 : 0.14, band * 0.9, bloom + 16)}
            {layer(line * 3.2, 6, spectrum ? 0.8 : 0.5, band * 0.95, 10)}
            {layer(line, 1, 1, band, 0)}
          </g>
        </svg>
      </span>
    </div>
  )
}

export { ComposerLoader }
export type { ComposerLoaderProps, ComposerLoaderTone }
