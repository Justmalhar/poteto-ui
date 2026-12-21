"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

import { Composer } from "@/components/ai/composer"
import { Suggestions, type Suggestion } from "@/components/ai/suggestions"

type EmptyStateProps = Omit<React.ComponentProps<"div">, "onSubmit"> & {
  greeting: React.ReactNode
  description?: React.ReactNode
  suggestions?: Suggestion[]
  /** Receives the composer's text or the picked suggestion. */
  onSubmit?: (value: string) => void
  /** Replaces the default composer. */
  composer?: React.ReactNode
}

function EmptyState({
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
        <h2 className="font-display text-[28px]/8 font-semibold tracking-[-0.035em] text-balance text-foreground @lg:text-display">
          {greeting}
        </h2>
        {description && <p className="text-prose text-balance text-muted-foreground">{description}</p>}
      </div>
      <div className="w-full text-left">{composer ?? <Composer onSubmit={onSubmit} />}</div>
      {suggestions.length > 0 && (
        <Suggestions items={suggestions} onSelect={onSubmit} className="justify-center" />
      )}
    </div>
  )
}

export { EmptyState }
export type { EmptyStateProps }
