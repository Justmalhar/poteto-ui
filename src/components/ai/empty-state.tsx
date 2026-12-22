"use client"

import * as React from "react"
import { ArrowUpRightIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { Composer } from "@/components/ai/composer"
import { Suggestions, type Suggestion } from "@/components/ai/suggestions"

type EmptyStateProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  suggestionLayout?: "chips" | "list"
  artwork?: React.ReactNode
  greeting: React.ReactNode
  description?: React.ReactNode
  suggestions?: Suggestion[]
  /** Receives the composer's text or the picked suggestion. */
  onSubmit?: (value: string) => void
  /** Replaces the default composer. */
  composer?: React.ReactNode
}

function EmptyState({
  suggestionLayout = "chips",
  artwork,
  greeting,
  description,
  suggestions = [],
  onSubmit,
  composer,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      className={cn("@container mx-auto flex w-full shrink-0 max-w-[720px] flex-col items-center gap-6 px-4 text-center", className)}
      {...props}
    >
      <div className="flex flex-col items-center gap-2 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-[420ms] motion-safe:ease-out-soft">
        {artwork && <div aria-hidden className="mb-2">{artwork}</div>}
        <h2 className={cn("font-display text-[32px]/9 font-semibold tracking-[-0.012em] text-balance text-foreground", artwork ? "@lg:text-[36px]/[1.15]" : "@lg:text-display")}>
          {greeting}
        </h2>
        {description && <p className="text-prose text-balance text-muted-foreground">{description}</p>}
      </div>
      <div className="w-full text-left">{composer ?? <Composer onSubmit={onSubmit} />}</div>
      {suggestions.length > 0 && suggestionLayout === "list" && (
        <div role="group" aria-label="Suggestions" className="flex w-full flex-col divide-y divide-border px-1 @md:px-3">
          {suggestions.map((item) => {
            const { label, icon, value } = typeof item === "string" ? { label: item, icon: null, value: item } : item
            return (
              <Button
                key={label}
                variant="ghost"
                type="button"
                onClick={() => onSubmit?.(value ?? label)}
                className="h-auto min-h-11 justify-start gap-3 rounded-none px-2 py-2 text-left text-ui whitespace-normal"
              >
                {icon}
                {label}
                <ArrowUpRightIcon aria-hidden className="ml-auto text-ink-3" />
              </Button>
            )
          })}
        </div>
      )}
      {suggestions.length > 0 && suggestionLayout === "chips" && (
        <Suggestions items={suggestions} onSelect={onSubmit} className={cn("justify-center", artwork && "[&_button]:bg-card [&_button]:shadow-ring [&_button:hover]:bg-wash")} />
      )}
    </div>
  )
}

export { EmptyState }
export type { EmptyStateProps }
