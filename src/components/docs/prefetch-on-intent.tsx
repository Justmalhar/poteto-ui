"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

// Long enough to ignore a pointer sweeping across the sidebar, short enough to beat the click.
const SETTLE = 65

// Loads a page once the pointer or focus settles on a link to it, or a press starts there, so the click
// paints at once. Links in view only warm the shell that all component pages share (partialPrefetching).
export function PrefetchOnIntent() {
  const router = useRouter()

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const onIntent = (event: Event) => {
      clearTimeout(timer)
      const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="/"]:not([target])')
      if (!link || link.pathname === window.location.pathname) return
      const load = () => router.prefetch(link.pathname, { kind: "full" })
      if (event.type === "pointerdown") load()
      else timer = setTimeout(load, SETTLE)
    }
    const events = ["pointerover", "pointerdown", "focusin"]
    events.forEach((name) => document.addEventListener(name, onIntent, { passive: true }))
    return () => {
      clearTimeout(timer)
      events.forEach((name) => document.removeEventListener(name, onIntent))
    }
  }, [router])

  return null
}
