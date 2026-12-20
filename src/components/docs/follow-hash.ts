import type { MouseEvent } from "react"

// A link to a #category on the page already open: let the browser move the hash itself, so the
// gallery hears hashchange and switches its filter. Next's client router would push it silently.
export function followHash(event: MouseEvent<HTMLAnchorElement>) {
  const url = new URL(event.currentTarget.href)
  if (!url.hash || url.pathname !== window.location.pathname) return
  event.preventDefault()
  window.location.hash = url.hash
}
