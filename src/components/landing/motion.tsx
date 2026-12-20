"use client"

import type { ReactNode } from "react"
import { MotionConfig, motion } from "motion/react"
import { cn } from "@/lib/utils"

export const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

// reducedMotion="user" keeps opacity changes and drops every transform for readers who ask for less motion.
export function LandingMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

// Fades a block in and lifts it 16px into place the first time it scrolls into view.
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -64px 0px" }}
      transition={{ ...snappy, delay }}
    >
      {children}
    </motion.div>
  )
}
