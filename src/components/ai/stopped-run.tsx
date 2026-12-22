"use client"

import * as React from "react"
import { PlayIcon, SquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"

type StoppedRunProps = React.ComponentProps<"div"> & {
  onContinue?: () => void
  label?: string
  continueLabel?: string
}

function StoppedRun({
  onContinue,
  label = "Stopped",
  continueLabel = "Continue",
  className,
  children,
  ...props
}: StoppedRunProps) {
  return (
    <div data-slot="stopped-run" className={cn("flex min-w-0 flex-col gap-3", className)} {...props}>
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Marker className="w-auto text-caption">
          <MarkerIcon className="grid w-2.5 place-items-center">
            <SquareIcon className="size-2.5 fill-current text-ink-3" />
          </MarkerIcon>
          <MarkerContent>{label}</MarkerContent>
        </Marker>
        {onContinue && (
          <Button variant="secondary" size="sm" onClick={onContinue}>
            <PlayIcon aria-hidden data-icon="inline-start" className="fill-current" />
            {continueLabel}
          </Button>
        )}
      </div>
    </div>
  )
}

export { StoppedRun }
export type { StoppedRunProps }
