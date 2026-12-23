"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import * as React from "react"
import { cn } from "@/lib/utils"

// One element with gaps cut out of it, so the fill still moves as one piece. Gaps are 2px, as on a stacked bar.
function segmentMask(count: number) {
  const part = `calc((100% - ${(count - 1) * 2}px) / ${count})`
  return `repeating-linear-gradient(to right, #000 0 ${part}, transparent ${part} calc(${part} + 2px))`
}

function Progress({
  className,
  children,
  value,
  segments,
  threshold,
  thresholdLabel,
  ...props
}: ProgressPrimitive.Root.Props & {
  /** Cuts the bar into this many equal parts, for a task with a known number of steps. */
  segments?: number
  /** Marks a value on the bar, such as a limit or a target, in the same units as value. */
  threshold?: number
  /** Names the mark, under the bar. */
  thresholdLabel?: React.ReactNode
}) {
  const { min = 0, max = 100 } = props
  const track = (
    <ProgressTrack style={segments ? { maskImage: segmentMask(segments) } : undefined}>
      <ProgressIndicator className={cn(segments && "rounded-none", threshold !== undefined && value !== null && value >= threshold && "bg-warn")} />
    </ProgressTrack>
  )
  const at = threshold === undefined ? 0 : Math.min(100, Math.max(0, ((threshold - min) / (max - min)) * 100))
  return (
    <ProgressPrimitive.Root
      value={value}
      data-slot="progress"
      className={cn("flex w-full flex-wrap items-center gap-x-3 gap-y-2", className)}
      {...props}
    >
      {children}
      {threshold === undefined ? (
        track
      ) : (
        <div data-slot="progress-threshold" className="w-full min-w-0">
          <div className="relative">
            {track}
            <span aria-hidden style={{ insetInlineStart: `${at}%` }} className="absolute -inset-y-1 -ms-px w-0.5 rounded-dot bg-foreground shadow-[0_0_0_2px_var(--card)]" />
          </div>
          {/* Shifted back by its own share of the width, so the label meets the mark and never leaves the bar. */}
          {thresholdLabel && (
            <div className="flex pt-2 text-caption text-muted-foreground tabular-nums">
              <span style={{ flexGrow: at }} />
              <span className="shrink-0">{thresholdLabel}</span>
              <span style={{ flexGrow: 100 - at }} />
            </div>
          )}
        </div>
      )}
    </ProgressPrimitive.Root>
  )
}

function ProgressTrack({ className, ...props }: ProgressPrimitive.Track.Props) {
  return (
    <ProgressPrimitive.Track
      className={cn(
        "relative flex h-1 w-full items-center overflow-x-hidden rounded-full bg-track",
        className
      )}
      data-slot="progress-track"
      {...props}
    />
  )
}

function ProgressIndicator({
  className,
  ...props
}: ProgressPrimitive.Indicator.Props) {
  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      className={cn("h-full rounded-full bg-primary transition-[width] duration-[420ms] ease-fold data-indeterminate:w-2/5 data-indeterminate:animate-pulse motion-reduce:transition-none motion-reduce:animate-none", className)}
      {...props}
    />
  )
}

function ProgressLabel({ className, ...props }: ProgressPrimitive.Label.Props) {
  return (
    <ProgressPrimitive.Label
      className={cn("text-ui font-medium", className)}
      data-slot="progress-label"
      {...props}
    />
  )
}

function ProgressValue({ className, ...props }: ProgressPrimitive.Value.Props) {
  return (
    <ProgressPrimitive.Value
      className={cn(
        "ms-auto text-ui text-muted-foreground tabular-nums",
        className
      )}
      data-slot="progress-value"
      {...props}
    />
  )
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
}
