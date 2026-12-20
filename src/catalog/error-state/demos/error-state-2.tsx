"use client"

import * as React from "react"
import { ErrorState } from "@/components/ai/error-state"

export default function ErrorStateRateLimit() {
  const [wait, setWait] = React.useState(15)
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <ErrorState
        key={wait}
        reason="You have hit the hourly message limit."
        retryAfter={15}
        onRetry={() => setWait((w) => w + 1)}
      />
      <ErrorState reason="This file type is not supported. Try a PDF or a PNG." />
    </div>
  )
}
