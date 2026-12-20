"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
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
  const reduce = useReducedMotion()
  return (
    <div
      data-slot="empty-state"
      className={cn("@container mx-auto flex w-full max-w-[720px] flex-col items-center gap-6 px-4 text-center", className)}
      {...props}
    >
      <motion.div
        className="flex flex-col items-center gap-2"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0.16 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2 className="font-display text-[32px] leading-9 font-semibold tracking-[-0.012em] text-balance text-foreground @lg:text-display">
          {greeting}
        </h2>
        {description && <p className="text-prose text-balance text-muted-foreground">{description}</p>}
      </motion.div>
      <div className="w-full text-left">{composer ?? <Composer onSubmit={onSubmit} />}</div>
      {suggestions.length > 0 && (
        <Suggestions items={suggestions} onSelect={onSubmit} className="justify-center" />
      )}
    </div>
  )
}

export { EmptyState }
export type { EmptyStateProps }
