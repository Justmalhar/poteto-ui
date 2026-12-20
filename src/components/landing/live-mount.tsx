"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

type LiveMountProps = {
  children: ReactNode
  className?: string
  // How far outside the viewport a demo mounts; it unmounts again once it leaves this band.
  margin?: string
}

// Mounts its children only while near the viewport, so a page of live demos keeps a bounded number running.
// When a demo unmounts the wrapper holds its last height, so content above the reader never jumps.
export function LiveMount({ children, className, margin = "400px 0px" }: LiveMountProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)
  const [held, setHeld] = useState<number>()

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([record]) => {
        if (!record.isIntersecting) setHeld(element.offsetHeight || undefined)
        setLive(record.isIntersecting)
      },
      { rootMargin: margin }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [margin])

  return (
    <div ref={ref} data-live={live ? "on" : "off"} className={cn("relative", className)} style={live ? undefined : { minHeight: held }}>
      {live ? children : <div aria-hidden className="absolute inset-0 m-auto h-10 w-40 animate-pulse rounded-full bg-track motion-reduce:animate-none" />}
    </div>
  )
}
