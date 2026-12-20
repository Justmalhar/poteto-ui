"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking" | "muted" | "ended"

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

// Speech, roughly: syllables inside phrases. Deterministic so the orb needs no randomness.
const speech = (t: number) => Math.abs(Math.sin(t * 6.1) * Math.sin(t * 1.9 + 0.7)) * (Math.sin(t * 0.9) > -0.6 ? 1 : 0.15)

function useLevel(active: boolean) {
  const [level, setLevel] = React.useState(0)
  React.useEffect(() => {
    if (!active) return
    const start = performance.now()
    const timer = setInterval(() => setLevel(speech((performance.now() - start) / 1000)), 90)
    return () => {
      clearInterval(timer)
      setLevel(0)
    }
  }, [active])
  return level
}

type VoiceOrbProps = React.ComponentProps<"div"> & {
  state: VoiceOrbState
  level?: number
  muted?: boolean
  label?: string
}

function VoiceOrb({ state, level: levelProp, muted: mutedProp = false, label, className, ...props }: VoiceOrbProps) {
  const reduce = useReducedMotion()
  const muted = mutedProp || state === "muted"
  const phase = state === "muted" ? "idle" : state
  const live = !reduce && (phase === "listening" || phase === "speaking")
  // Without a level from a real mic or player, the orb follows a made up speech rhythm.
  const simulated = useLevel(live && levelProp === undefined)
  const level = levelProp === undefined ? simulated : Math.max(0, Math.min(1, levelProp))
  const core = reduce
    ? 1
    : phase === "listening"
      ? 0.94 + level * 0.12
      : phase === "speaking"
        ? 1 + level * 0.1
        : phase === "thinking"
          ? 0.9
          : phase === "ended"
            ? 0.82
            : 1
  const halo = reduce ? 1 : phase === "listening" ? 1.04 + level * 0.18 : phase === "speaking" ? 1.08 + level * 0.12 : 1

  return (
    <div
      data-slot="voice-orb"
      data-phase={phase}
      data-state={state}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("group/orb relative grid aspect-square place-items-center", className)}
      {...props}
    >
      <motion.span
        className="absolute inset-0 rounded-full bg-chart-1/10 transition-opacity duration-[420ms] group-data-[phase=ended]/orb:opacity-0 group-data-[phase=idle]/orb:opacity-60"
        animate={{ scale: halo }}
        transition={reduce ? { duration: 0 } : snappy}
      />
      <motion.span
        className={cn(
          "relative block size-[76%] overflow-hidden rounded-full transition-[filter,opacity] duration-[420ms]",
          "bg-[radial-gradient(circle_at_32%_28%,color-mix(in_srgb,var(--chart-2)_70%,white)_0%,var(--chart-2)_28%,var(--chart-1)_68%,color-mix(in_srgb,var(--chart-1)_60%,black)_100%)]",
          (muted || phase === "ended") && "opacity-40 saturate-0"
        )}
        animate={{ scale: core }}
        transition={reduce ? { duration: 0 } : snappy}
      >
        <span
          className={cn(
            "absolute inset-[-30%] bg-[conic-gradient(from_0deg,transparent_0%,color-mix(in_srgb,white_55%,transparent)_12%,transparent_26%,transparent_50%,color-mix(in_srgb,var(--chart-5)_60%,transparent)_64%,transparent_80%)] opacity-0 mix-blend-soft-light transition-opacity duration-[420ms]",
            "animate-spin [animation-duration:2.4s] group-data-[phase=thinking]/orb:opacity-100 motion-reduce:animate-none"
          )}
        />
        <span className="absolute inset-[-25%] animate-drift bg-[radial-gradient(circle_at_70%_80%,color-mix(in_srgb,var(--chart-5)_45%,transparent),transparent_55%)] motion-reduce:animate-none" />
      </motion.span>
      {/* Reduced motion keeps the state without travel: a ring that only appears while the mic is open. */}
      <span className="absolute inset-[6%] hidden rounded-full opacity-0 shadow-[0_0_0_3px_var(--chart-1)] group-data-[phase=listening]/orb:opacity-100 group-data-[phase=speaking]/orb:opacity-50 motion-reduce:block" />
    </div>
  )
}

export { VoiceOrb }
export type { VoiceOrbProps, VoiceOrbState }
