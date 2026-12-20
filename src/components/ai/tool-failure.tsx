"use client"

import * as React from "react"
import { CircleXIcon, RotateCcwIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ToolCallIcon, ToolStatus } from "@/components/ai/tool-call"

type ToolFailureProps = Omit<React.ComponentProps<"div">, "title"> & {
  name: string
  error: string
  attempt: number
  maxAttempts?: number
  icon?: React.ReactNode
  description?: React.ReactNode
  retrying?: boolean
  onRetry?: () => void
  stroke?: boolean
}

function ToolFailure({
  name,
  error,
  attempt,
  maxAttempts,
  icon,
  description,
  retrying = false,
  onRetry,
  stroke = true,
  className,
  ...props
}: ToolFailureProps) {
  const exhausted = maxAttempts !== undefined && attempt >= maxAttempts
  return (
    <div
      data-slot="tool-failure"
      data-retrying={retrying || undefined}
      className={cn("flex w-full min-w-0 flex-col gap-3 rounded-lg bg-card p-4", stroke && "shadow-ring", className)}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3">
        <ToolCallIcon>{icon}</ToolCallIcon>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label font-medium text-foreground">{name}</span>
          {description && <span className="truncate text-caption font-medium text-muted-foreground">{description}</span>}
        </span>
        <ToolStatus status={retrying ? "running" : "error"} />
      </div>
      <div className="flex min-w-0 items-start gap-2 rounded-sm bg-wash px-3 py-2.5">
        <CircleXIcon aria-hidden className="mt-px size-4 shrink-0 text-destructive" />
        <p className="line-clamp-2 min-w-0 text-ui font-medium text-foreground">{error}</p>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
        <span className="font-mono text-caption text-muted-foreground tabular-nums">
          Attempt {attempt}
          {maxAttempts !== undefined && ` of ${maxAttempts}`}
        </span>
        <span className="min-w-0 flex-1 truncate text-caption font-medium text-muted-foreground">
          {exhausted ? "No automatic retries left" : "Retries this call only, the turn keeps going"}
        </span>
        <Button variant="secondary" size="sm" loading={retrying} onClick={onRetry} className="ml-auto">
          <RotateCcwIcon data-icon="inline-start" aria-hidden />
          Retry
        </Button>
      </div>
    </div>
  )
}

export { ToolFailure }
export type { ToolFailureProps }
