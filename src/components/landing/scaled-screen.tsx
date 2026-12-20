"use client"

import { useEffect, useRef, useState } from "react"
import { Demo } from "@/components/docs/demo"
import { FILL_DEMO } from "./screen-frame"

// Lays a full-screen demo out at desktop size, then scales it to the box: a true thumbnail of the
// wide layout. It is inert, so nothing inside can take focus or a click.
export function ScaledScreen({ id, width = 1000, height = 640 }: { id: string; width?: number; height?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)

  useEffect(() => {
    const element = box.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [width])

  return (
    <div ref={box} className="relative overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
      <div
        aria-hidden
        inert
        className="pointer-events-none absolute top-0 left-0 origin-top-left transition-opacity duration-[220ms] ease-out-soft select-none motion-reduce:transition-none"
        style={{ width, height, transform: `scale(${scale})`, opacity: scale ? 1 : 0 }}
      >
        <div className={FILL_DEMO}>
          <Demo id={id} />
        </div>
      </div>
    </div>
  )
}
