"use client"

import { useEffect, useRef, useState } from "react"
import { FILL_DEMO } from "@/components/landing/screen-frame"
import { cn } from "@/lib/utils"
import { Demo } from "./demo"

// A full-screen demo laid out at desktop size and scaled down to its box: a true thumbnail of the wide
// layout. It mounts only while near the viewport and unmounts again once it leaves, so a gallery of
// screens keeps a bounded number running. The box holds its aspect ratio, so nothing jumps either way.
// fill stretches a screen demo to the box; without it the demo keeps its natural height, top aligned (page sections).
export function ScreenThumbnail({
  id,
  width = 1280,
  height = 800,
  fill = true,
  className,
}: {
  id: string
  width?: number
  height?: number
  fill?: boolean
  className?: string
}) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const element = box.current
    if (!element) return
    const resize = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width))
    const near = new IntersectionObserver(([record]) => setLive(record.isIntersecting), { rootMargin: "200px 0px" })
    resize.observe(element)
    near.observe(element)
    return () => {
      resize.disconnect()
      near.disconnect()
    }
  }, [width])

  const shown = live && scale > 0
  return (
    <div ref={box} className={cn("relative overflow-hidden", className)} style={{ aspectRatio: `${width} / ${height}` }}>
      {!shown && <div aria-hidden className="absolute inset-0 m-auto h-8 w-32 animate-pulse rounded-full bg-track motion-reduce:animate-none" />}
      {live && (
        <div
          aria-hidden
          inert
          className="pointer-events-none absolute top-0 left-0 origin-top-left bg-background transition-opacity duration-[220ms] ease-out-soft select-none motion-reduce:transition-none"
          style={{ width, height, transform: `scale(${scale})`, opacity: shown ? 1 : 0 }}
        >
          <div className={fill ? FILL_DEMO : "w-full"}>
            <Demo id={id} />
          </div>
        </div>
      )}
    </div>
  )
}
