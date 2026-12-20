"use client"

import { flushSync } from "react-dom"
import { useTheme } from "next-themes"

// Reveals the next theme as a circle growing from the pointer (View Transitions), or switches
// instantly where that API is missing or the reader prefers reduced motion. DESIGN.md 11.2.
export function useThemeFlip() {
  const { resolvedTheme, setTheme } = useTheme()

  return (event?: { clientX: number; clientY: number }) => {
    const next = resolvedTheme === "dark" ? "light" : "dark"
    const apply = () => {
      document.documentElement.classList.toggle("dark", next === "dark")
      flushSync(() => setTheme(next))
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!document.startViewTransition || reduce) return apply()

    const x = event?.clientX || window.innerWidth / 2
    const y = event?.clientY || 0
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
      )
    })
  }
}
