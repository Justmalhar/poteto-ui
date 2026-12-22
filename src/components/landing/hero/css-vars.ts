import type { MotionStyle, MotionValue } from "motion/react"

// motion writes custom properties from motion values, but its style type does not list them.
export const cssVars = (vars: Record<`--${string}`, MotionValue<number>>) => vars as MotionStyle
