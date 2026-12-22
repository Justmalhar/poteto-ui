"use client"

import * as React from "react"
import { ErrorPage } from "@/components/templates/error-pages"

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export default function ErrorPagesOffline() {
  const tries = React.useRef(0)
  const retry = React.useCallback(async () => {
    await wait(800)
    if (++tries.current < 2) throw new Error("Still offline")
  }, [])
  return (
    <div className="mx-auto h-[640px] w-full max-w-[390px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ErrorPage
        kind="offline"
        tried="Can I freeze the plum cake if I already put the glaze on it?"
        onRetry={retry}
        retryAfter={10}
        backTitle="You are back online"
      />
    </div>
  )
}
