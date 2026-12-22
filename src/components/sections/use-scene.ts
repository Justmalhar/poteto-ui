"use client"

import * as React from "react"
import { useReducedMotion } from "motion/react"

// A scene is a row of frames. Each hold is how long one frame stays before the next, so there is one more frame than holds.
// It starts and rests on the last frame. Only a scene that loads off screen rewinds, so nobody sees a finished picture jump back.
function useScene<T extends HTMLElement = HTMLDivElement>(holds: readonly number[]) {
  const ref = React.useRef<T>(null)
  const reduce = useReducedMotion()
  const last = holds.length
  const [frame, setFrame] = React.useState(last)
  const [visible, setVisible] = React.useState(false)

  React.useEffect(() => {
    const host = ref.current
    if (!host || reduce) return
    let first = true
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (first && !entry.isIntersecting) setFrame(0)
        first = false
        setVisible(entry.intersectionRatio >= 0.35)
      },
      { threshold: [0, 0.35] }
    )
    observer.observe(host)
    return () => observer.disconnect()
  }, [reduce])

  React.useEffect(() => {
    if (!visible || reduce || frame >= last) return
    const timer = setTimeout(() => setFrame(frame + 1), holds[frame])
    return () => clearTimeout(timer)
  }, [visible, reduce, frame, last, holds])

  return { ref, frame: reduce ? last : frame, done: reduce || frame >= last, replay: () => setFrame(0) }
}

export { useScene }
