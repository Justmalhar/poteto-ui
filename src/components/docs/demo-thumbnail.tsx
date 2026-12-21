"use client"

import { useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"
import { Demo } from "./demo"

// Demos lay out in a 420px canvas and shrink to the well's width only; a tall demo is top aligned and
// fades out at the bottom edge instead of shrinking until its text is unreadable.
const CANVAS = 420
const PADDING = 40
const MIN_SCALE = 0.6

type Fit = { scale: number; top: boolean }

export function DemoThumbnail({ id }: { id: string }) {
  const well = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [fit, setFit] = useState<Fit | null>(null)

  // Mount as the well nears the screen to keep the index light. Demos must not scroll the page on
  // mount: cmdk rows scroll only their list (ui/command confineScroll).
  useEffect(() => {
    const element = well.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([record]) => {
        if (record.isIntersecting) {
          setMounted(true)
          observer.disconnect()
        }
      },
      { rootMargin: "200px 0px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const box = well.current
    const inner = content.current
    if (!mounted || !box || !inner) return
    const measure = () => {
      // Lay out like the detail page frame (a centered flex row), then measure the demo itself, not the canvas.
      const children = [...inner.children] as HTMLElement[]
      const left = Math.min(...children.map((child) => child.offsetLeft))
      const width = Math.max(...children.map((child) => child.offsetLeft + child.offsetWidth)) - left
      const height = inner.offsetHeight
      if (!width || !height) return
      const scale = Math.max(MIN_SCALE, Math.min(1, (box.clientWidth - PADDING) / width))
      setFit({ scale, top: height * scale > box.clientHeight - PADDING })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [mounted])

  return (
    <div ref={well} className={cn("relative size-full overflow-clip", fit?.top && "mask-b-from-75%")}>
      <div
        aria-hidden
        inert
        className={cn(
          "pointer-events-none absolute left-1/2 transition-opacity duration-[220ms] ease-out-soft select-none motion-reduce:transition-none",
          fit?.top ? "top-5 origin-top" : "top-1/2 origin-center",
          fit ? "opacity-100" : "opacity-0"
        )}
        style={{
          width: CANVAS,
          transform: `translate(-50%, ${fit?.top ? "0" : "-50%"}) scale(${fit?.scale ?? 1})`,
        }}
      >
        <div ref={content} className="flex w-full min-w-0 items-center justify-center">
          {mounted && <Demo id={id} />}
        </div>
      </div>
    </div>
  )
}
