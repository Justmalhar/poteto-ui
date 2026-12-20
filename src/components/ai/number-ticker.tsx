"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react"
import { cn } from "@/lib/utils"

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const EASE_OUT = [0.22, 1, 0.36, 1] as const

type NumberTickerProps = Omit<React.ComponentProps<"span">, "children"> & {
  value: number
  locale?: string
  format?: Intl.NumberFormatOptions
  stagger?: number
}

// The wheel turns by the change in everything at and left of its place, so a carry
// rolls forward like an odometer (9 to 0 goes through nothing) and a drop rolls back.
// Capped at one full turn so a big jump never spins a wheel round and round.
function wheelSteps(delta: number) {
  if (delta === 0) return 0
  return Math.sign(delta) * (((Math.abs(delta) - 1) % 10) + 1)
}

function WheelCell({ digit, position }: { digit: number; position: MotionValue<number> }) {
  // Offset from the window in cells, wrapped to [-5, 5) so the wheel has no seam.
  const y = useTransform(position, (p) => `${((((digit - p) % 10) + 15) % 10) * 100 - 500}%`)
  return (
    <motion.span aria-hidden className="absolute inset-x-0 top-0 h-[1lh] text-center" style={{ y }}>
      {digit}
    </motion.span>
  )
}

function Wheel({ prefix, delay }: { prefix: number; delay: number }) {
  const reduce = useReducedMotion()
  const position = useMotionValue(prefix % 10)
  const last = React.useRef(prefix)
  // Where the wheel is headed, not where it is: a change arriving mid-roll must add to the old target.
  const goal = React.useRef(prefix % 10)
  // Stagger only from rest. Once a roll is scheduled, later changes start at once, or a stream of
  // changes faster than the delay (a slider drag) keeps rescheduling the wheel and it never moves.
  const moving = React.useRef(false)

  React.useEffect(() => {
    const steps = wheelSteps(prefix - last.current)
    last.current = prefix
    if (steps === 0) return
    goal.current += steps
    const target = goal.current
    if (reduce) {
      position.set(target)
      return
    }
    const controls = animate(position, target, {
      duration: 0.42,
      ease: EASE_OUT,
      delay: moving.current ? 0 : delay / 1000,
      onComplete: () => {
        moving.current = false
      },
    })
    moving.current = true
    return () => controls.stop()
  }, [prefix, delay, reduce, position])

  return (
    <span className="relative inline-block h-[1lh] w-[1ch] [clip-path:inset(0)]">
      {/* In-flow digit keeps the wheel on the text baseline; the cells ride over it. */}
      <span className="invisible">0</span>
      {DIGITS.map((d) => (
        <WheelCell key={d} digit={d} position={position} />
      ))}
    </span>
  )
}

function NumberTicker({ value, locale = "en-US", format, stagger = 40, className, ...props }: NumberTickerProps) {
  const text = new Intl.NumberFormat(locale, format).format(value)
  const chars = Array.from(text)
  const digits = chars.filter((c) => c >= "0" && c <= "9").join("")
  let seen = 0
  return (
    <span
      data-slot="number-ticker"
      className={cn("relative inline-flex items-baseline tabular-nums", className)}
      {...props}
    >
      <span aria-hidden className="inline-flex [mask-image:linear-gradient(transparent,black_12%,black_88%,transparent)]">
        {chars.map((char, i) => {
          const isDigit = char >= "0" && char <= "9"
          if (isDigit) seen += 1
          const place = digits.length - seen
          if (!isDigit) {
            return (
              <span key={`${chars.length - i}-${char}`} className="inline-block h-[1lh]">
                {char}
              </span>
            )
          }
          // ponytail: last 15 digits of the prefix, past that a float loses the ones; only the change matters
          const prefix = Number(digits.slice(Math.max(0, seen - 15), seen))
          return <Wheel key={`d${place}`} prefix={prefix} delay={place * stagger} />
        })}
      </span>
      <span className="sr-only">{text}</span>
    </span>
  )
}

export { NumberTicker }
export type { NumberTickerProps }
