"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

type TypingIndicatorProps = React.ComponentProps<"div"> & {
  bubble?: boolean
  label?: string
}

function TypingIndicator({ bubble = true, label = "Assistant is typing", className, ...props }: TypingIndicatorProps) {
  const reduce = useReducedMotion()
  return (
    <div
      role="status"
      data-slot="typing-indicator"
      className={cn(
        "inline-flex items-center gap-1 text-ink-3",
        bubble && "h-11 rounded-lg bg-wash px-4",
        className
      )}
      {...props}
    >
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          aria-hidden
          className="size-1.5 rounded-full bg-current"
          initial={{ opacity: 0.3, y: 0 }}
          animate={reduce ? { opacity: 0.64, y: 0 } : { opacity: [0.3, 1, 0.3], y: [0, -2, 0] }}
          transition={reduce ? { duration: 0 } : { duration: 1.2, ease: "easeInOut", repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
    </div>
  )
}

export { TypingIndicator }
export type { TypingIndicatorProps }
