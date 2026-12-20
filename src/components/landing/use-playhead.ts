"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useReducedMotion } from "motion/react"

const TICK = 100

// A clock for scripted demos: it runs only while its element is on screen, the tab is visible and the
// reader has not paused it. Reduced motion starts at the end, so the finished state shows without travel.
// `threshold` is the share of the element that must be on screen before the clock runs.
export function usePlayhead(duration: number, threshold = 0.35) {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState(0)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [skipped, setSkipped] = useState(false)

  if (reduce && !skipped) {
    setSkipped(true)
    setT(duration)
  }

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(([record]) => setVisible(record.isIntersecting), { threshold })
    observer.observe(element)
    return () => observer.disconnect()
  }, [threshold])

  const running = visible && !paused && t < duration
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setT((value) => Math.min(duration, value + TICK))
    }, TICK)
    return () => window.clearInterval(timer)
  }, [running, duration])

  const replay = useCallback(() => {
    setPaused(false)
    setT(0)
  }, [])

  return { ref, t, setT, paused, setPaused, replay, done: t >= duration, running }
}
