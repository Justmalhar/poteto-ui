"use client"

import * as React from "react"
import { CircleXIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

function useCountdown(seconds?: number) {
  const [left, setLeft] = React.useState(seconds ?? 0)
  const [source, setSource] = React.useState(seconds)
  if (source !== seconds) {
    setSource(seconds)
    setLeft(seconds ?? 0)
  }
  React.useEffect(() => {
    if (left <= 0) return
    const timer = setTimeout(() => setLeft((s) => s - 1), 1000)
    return () => clearTimeout(timer)
  }, [left])
  return left
}

type ErrorStateProps = React.ComponentProps<"div"> & {
  reason: React.ReactNode
  onRetry?: () => void
  retryLabel?: string
  retryAfter?: number
  retrying?: boolean
}

function ErrorState({
  reason,
  onRetry,
  retryLabel = "Retry",
  retryAfter,
  retrying = false,
  className,
  ...props
}: ErrorStateProps) {
  const left = useCountdown(retryAfter)
  return (
    <div
      role="alert"
      data-slot="error-state"
      className={cn(
        "flex w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-lg bg-card py-2 pr-2 pl-3.5 shadow-ring",
        className
      )}
      {...props}
    >
      <CircleXIcon aria-hidden className="size-4 shrink-0 text-destructive" />
      <p className="min-w-0 flex-1 text-ui font-medium text-foreground">{reason}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" loading={retrying} disabled={left > 0} onClick={onRetry} className="ml-auto">
          {left > 0 ? (
            <span>
              {retryLabel} in <span className="tabular-nums">{left}s</span>
            </span>
          ) : (
            <>
              <RotateCcwIcon aria-hidden data-icon="inline-start" />
              {retryLabel}
            </>
          )}
        </Button>
      )}
    </div>
  )
}

export { ErrorState }
export type { ErrorStateProps }
