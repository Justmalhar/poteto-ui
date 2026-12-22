"use client"

import { useRef, type ReactNode } from "react"
import { MeadowLife } from "./coast/coast-life"
import { useCoast } from "./coast/use-coast"

// The hero's coast at the other time of day: the page opens in daylight and ends at night, or the reverse in dark mode.
export function ClosingCoast({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const back = useRef<HTMLCanvasElement>(null)
  useCoast({ root, back }, { flip: true })
  return (
    <div ref={root} className="coast coast-flip">
      <div aria-hidden className="coast-scene">
        <div className="coast-art">
          <canvas ref={back} className="coast-canvas" />
          <MeadowLife defs={false} />
        </div>
      </div>
      {children}
    </div>
  )
}
