"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

type Suggestion = string | { label: string; icon?: React.ReactNode; value?: string }

function Suggestions({
  items,
  onSelect,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "onSelect"> & {
  items: Suggestion[]
  onSelect?: (value: string) => void
}) {
  return (
    <div
      data-slot="suggestions"
      role="group"
      aria-label="Suggestions"
      className={cn("flex flex-wrap gap-1.5", className)}
      {...props}
    >
      {items.map((item, index) => {
        const { label, icon, value } = typeof item === "string" ? { label: item, icon: undefined, value: item } : item
        return (
          <div
            key={label}
            className="min-w-0 max-w-full motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:slide-in-from-bottom-1.5 motion-safe:fill-mode-both motion-safe:duration-[260ms] motion-safe:ease-pop"
            style={{ animationDelay: `${index * 40}ms` }}
          >
            <Button
              type="button"
              variant="secondary"
              onClick={() => onSelect?.(value ?? label)}
              className="h-8 max-w-full gap-1.5 px-3 text-ui text-foreground transition-[background-color,scale] duration-[260ms] ease-spring motion-safe:active:not-aria-[haspopup]:not-disabled:scale-[0.975] [&_svg:not([class*='size-'])]:size-3.5 [&_svg]:text-ink-3"
            >
              {icon}
              <span className="truncate">{label}</span>
            </Button>
          </div>
        )
      })}
    </div>
  )
}

export { Suggestions }
export type { Suggestion }
