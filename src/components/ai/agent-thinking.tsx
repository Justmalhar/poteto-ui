"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

type AgentThinkingVariant = "wave" | "orbit" | "pulse" | "bars"
type AgentThinkingTone = "ink" | "muted"

const CYCLE_MS = 1400
const TICK_MS = 70
const TRAIL = 0.34
const FLOOR = 0.16
const REST = 0.36

function cellPosition(variant: "wave" | "orbit", i: number) {
  const col = i % 3
  const row = Math.floor(i / 3)
  if (variant === "wave") return ((col + row) / 4) * 0.75
  if (i === 4) return -1
  return (Math.atan2(row - 1, col - 1) / (2 * Math.PI) + 1.25) % 1
}

function gridOpacities(variant: "wave" | "orbit", phase: number) {
  return Array.from({ length: 9 }, (_, i) => {
    const position = cellPosition(variant, i)
    if (position < 0) return FLOOR
    const behind = (phase - position + 1) % 1
    return FLOOR + (1 - FLOOR) * Math.max(0, 1 - behind / TRAIL) ** 1.5
  })
}

function DotGrid({ variant }: { variant: "wave" | "orbit" }) {
  const reduce = useReducedMotion()
  const [phase, setPhase] = React.useState<number | null>(null)

  React.useEffect(() => {
    if (reduce) return
    const started = performance.now()
    const id = setInterval(() => setPhase(((performance.now() - started) % CYCLE_MS) / CYCLE_MS), TICK_MS)
    return () => clearInterval(id)
  }, [reduce])

  const opacities = phase === null || reduce ? Array(9).fill(REST) : gridOpacities(variant, phase)
  return (
    <span aria-hidden className="grid grid-cols-[repeat(3,3px)] gap-0.5">
      {opacities.map((opacity, i) => (
        <span
          key={i}
          className="size-[3px] rounded-[1px] bg-current transition-opacity duration-[160ms] ease-[ease] motion-reduce:transition-none"
          style={{ opacity }}
        />
      ))}
    </span>
  )
}

function Indicator({ variant }: { variant: AgentThinkingVariant }) {
  const reduce = useReducedMotion()
  if (variant === "wave" || variant === "orbit") return <DotGrid variant={variant} />
  if (variant === "pulse") {
    return (
      <motion.span
        aria-hidden
        className="size-2 rounded-full bg-current"
        initial={{ opacity: 0.4 }}
        animate={reduce ? { opacity: REST, scale: 1 } : { opacity: [0.4, 1, 0.4], scale: [0.9, 1, 0.9] }}
        transition={reduce ? { duration: 0 } : { duration: 1.4, ease: "easeInOut", repeat: Infinity }}
      />
    )
  }
  return (
    <span aria-hidden className="flex h-3 items-center gap-0.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-full w-0.5 origin-center rounded-dot bg-current"
          initial={{ scaleY: 0.35, opacity: 1 }}
          animate={reduce ? { scaleY: 0.6, opacity: REST } : { scaleY: [0.35, 1, 0.35] }}
          transition={reduce ? { duration: 0 } : { duration: 0.9, ease: "easeInOut", repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  )
}

function useElapsed(running = true) {
  const [elapsed, setElapsed] = React.useState(0)
  React.useEffect(() => {
    if (!running) return
    const started = performance.now()
    const id = setInterval(() => setElapsed((performance.now() - started) / 1000), 100)
    return () => clearInterval(id)
  }, [running])
  return elapsed
}

// Hidden from assistive tech: inside role="status" a ticking count would be re-announced every second.
function ElapsedTimer() {
  const elapsed = useElapsed()
  return (
    <span aria-hidden className="font-mono text-caption text-muted-foreground tabular-nums">
      {elapsed.toFixed(1)}s
    </span>
  )
}

type AgentThinkingProps = React.ComponentProps<"div"> & {
  variant?: AgentThinkingVariant
  label?: string
  showTimer?: boolean
  shimmer?: boolean
  tone?: AgentThinkingTone
}

function AgentThinking({
  variant = "wave",
  label = "Thinking",
  showTimer = true,
  shimmer = true,
  tone = "ink",
  className,
  ...props
}: AgentThinkingProps) {
  return (
    <div
      role="status"
      data-slot="agent-thinking"
      data-variant={variant}
      data-tone={tone}
      className={cn("inline-flex min-w-0 items-center gap-2", className)}
      {...props}
    >
      <span className={cn("grid size-4 shrink-0 place-items-center", tone === "ink" ? "text-foreground" : "text-muted-foreground")}>
        <Indicator variant={variant} />
      </span>
      <span
        className={cn(
          "truncate text-ui font-medium",
          shimmer ? "text-shimmer" : tone === "ink" ? "text-foreground" : "text-muted-foreground"
        )}
      >
        {label}
      </span>
      {showTimer && <ElapsedTimer />}
    </div>
  )
}

export { AgentThinking, useElapsed }
export type { AgentThinkingProps, AgentThinkingVariant, AgentThinkingTone }
