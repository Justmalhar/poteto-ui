"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

type Suggestion = string | { label: string; icon?: React.ReactNode; value?: string }

const POP = [0.24, 1.34, 0.38, 1] as const

function Suggestions({
  items,
  onSelect,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "onSelect"> & {
  items: Suggestion[]
  onSelect?: (value: string) => void
}) {
  const reduce = useReducedMotion()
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
          <motion.div
            key={label}
            className="min-w-0 max-w-full"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={reduce ? { duration: 0.16 } : { duration: 0.26, ease: POP, delay: index * 0.04 }}
          >
            <Button
              type="button"
              variant="secondary"
              onClick={() => onSelect?.(value ?? label)}
              className="h-8 max-w-full gap-1.5 px-3 text-ui text-foreground transition-[background-color,scale] duration-[260ms] ease-spring active:not-aria-[haspopup]:not-disabled:scale-[0.975] [&_svg:not([class*='size-'])]:size-3.5 [&_svg]:text-ink-3"
            >
              {icon}
              <span className="truncate">{label}</span>
            </Button>
          </motion.div>
        )
      })}
    </div>
  )
}

export { Suggestions }
export type { Suggestion }
