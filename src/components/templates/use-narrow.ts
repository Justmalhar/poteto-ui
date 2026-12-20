"use client"

import * as React from "react"

/** Tracks whether an element is narrower than a breakpoint, so layout follows the template's own width. Starts wide so the server render and first paint agree. */
function useNarrow(ref: React.RefObject<HTMLElement | null>, breakpoint: number) {
  const [narrow, setNarrow] = React.useState(false)
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => setNarrow(el.getBoundingClientRect().width < breakpoint)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, breakpoint])
  return narrow
}

export { useNarrow }
