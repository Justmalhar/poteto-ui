"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type BranchSwitcherProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  index: number
  count: number
  onIndexChange: (index: number) => void
}

function BranchSwitcher({ index, count, onIndexChange, className, ...props }: BranchSwitcherProps) {
  if (count < 2) return null
  return (
    <div
      role="group"
      aria-label="Response versions"
      data-slot="branch-switcher"
      className={cn("inline-flex items-center gap-0.5 first:-ms-1.5 text-caption font-medium text-muted-foreground", className)}
      {...props}
    >
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous version"
        disabled={index <= 0}
        onClick={() => onIndexChange(index - 1)}
        className="relative text-ink-3 after:absolute after:-inset-x-0.5 after:-inset-y-2 hover:text-foreground"
      >
        <ChevronLeftIcon aria-hidden />
      </Button>
      <span aria-live="polite" className="min-w-9 text-center tabular-nums">
        <span className="sr-only">Version </span>
        {index + 1} / {count}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next version"
        disabled={index >= count - 1}
        onClick={() => onIndexChange(index + 1)}
        className="relative text-ink-3 after:absolute after:-inset-x-0.5 after:-inset-y-2 hover:text-foreground"
      >
        <ChevronRightIcon aria-hidden />
      </Button>
    </div>
  )
}

export { BranchSwitcher }
export type { BranchSwitcherProps }
