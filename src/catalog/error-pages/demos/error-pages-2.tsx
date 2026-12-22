"use client"

import * as React from "react"
import { ErrorPage } from "@/components/templates/error-pages"

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export default function ErrorPagesCrashed() {
  const tries = React.useRef(0)
  // Misses once, then works, so both outcomes can be seen.
  const retry = React.useCallback(async () => {
    await wait(900)
    if (++tries.current < 2) throw new Error("Still down")
  }, [])
  return (
    <div className="h-[640px] w-full overflow-hidden rounded-lg bg-background shadow-ring">
      <ErrorPage
        kind="crashed"
        tried="fennel.example/c/dinners-for-this-week"
        onRetry={retry}
        retryAfter={8}
        backTitle="Fixed. Opening your chat"
        requestId="req_5mT08vQe"
        links={[{ label: "Status page", href: "#" }]}
      />
    </div>
  )
}
