"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

const POP = [0.24, 1.34, 0.38, 1] as const
const DRAIN = [0.55, 0, 0.75, 0.4] as const
// With reduced motion only the fade is left: position and size jump.
const FADE = { duration: 0.16, y: { duration: 0 }, scale: { duration: 0 } } as const

type ScrollAnchorProps = Omit<React.ComponentProps<typeof Button>, "children"> & {
  visible?: boolean
  /** Unread messages below the fold. Shows a count badge when above zero. */
  count?: number
}

function ScrollAnchor({ visible = true, count = 0, className, ...props }: ScrollAnchorProps) {
  const reduce = useReducedMotion()
  const label = count > 0 ? `Scroll to bottom, ${count} new ${count === 1 ? "message" : "messages"}` : "Scroll to bottom"
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="relative inline-flex"
          initial={{ opacity: 0, y: 8, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: reduce ? FADE : { duration: 0.26, ease: POP } }}
          exit={reduce ? { opacity: 0, transition: { duration: 0.16 } } : { opacity: 0, y: 8, scale: 0.9, transition: { duration: 0.22, ease: DRAIN } }}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            data-slot="scroll-anchor"
            aria-label={label}
            className={cn(
              "glass text-foreground shadow-float hover:bg-[color-mix(in_srgb,var(--card)_92%,transparent)]",
              className
            )}
            {...props}
          >
            <ArrowDownIcon aria-hidden />
          </Button>
          <AnimatePresence>
            {count > 0 && (
              <motion.span
                key="badge"
                aria-hidden
                className="pointer-events-none absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-meta font-medium text-primary-foreground tabular-nums shadow-[0_0_0_2px_var(--card)]"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.5 }}
                transition={reduce ? FADE : { duration: 0.26, ease: POP }}
              >
                {count > 99 ? "99+" : count}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { ScrollAnchor }
export type { ScrollAnchorProps }
