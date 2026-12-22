"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { WordmarkLogo, type Wordmark } from "@/components/sections/logo-cloud-wordmark"

const SLOTS = 4
const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const subscribeNever = () => () => {}

type LogoCarouselProps = {
  items: Wordmark[]
  interval?: number
  className?: string
}

// Four slots that each swap their mark in turn, a beat apart. No marquee: nothing drifts, and readers who ask for less motion start paused.
function LogoCarousel({ items, interval = 3200, className }: LogoCarouselProps) {
  const reduce = useReducedMotion()
  const [page, setPage] = React.useState(0)
  const [chosen, setChosen] = React.useState<boolean | null>(null)
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  // The server cannot know the setting, so the first render matches it and the button changes right after.
  const hydrated = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const wanted = chosen ?? !(hydrated && reduce)
  const playing = wanted && !hovered && !focused
  const pages = Math.max(1, Math.ceil(items.length / SLOTS))

  React.useEffect(() => {
    if (!playing || pages < 2) return
    const timer = setInterval(() => setPage((p) => (Math.min(p, pages - 1) + 1) % pages), interval)
    return () => clearInterval(timer)
  }, [playing, pages, interval])

  const current = Math.min(page, pages - 1)
  const shown = Array.from({ length: Math.min(SLOTS, items.length) }, (_, slot) =>
    items[(current * SLOTS + slot) % items.length]
  )

  return (
    <div
      className={cn("flex flex-col items-center gap-5", className)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      }}
    >
      <ul aria-label={`Customers, set ${current + 1} of ${pages}`} className="grid w-full grid-cols-2 gap-y-8 @2xl:grid-cols-4">
        {shown.map((item, slot) => (
          <li key={slot} className="grid h-12 place-items-center overflow-hidden text-ink-64">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${item.name}-${current}`}
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, y: -18, filter: "blur(4px)" }}
                transition={reduce ? { duration: 0.16 } : { ...snappy, delay: slot * 0.09 }}
                className="col-start-1 row-start-1"
              >
                <WordmarkLogo {...item} />
              </motion.span>
            </AnimatePresence>
          </li>
        ))}
      </ul>
      {pages > 1 && (
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show set ${i + 1}`}
                aria-current={i === current || undefined}
                onClick={() => setPage(i)}
                className="focus-ring hit-area grid h-4 place-items-center rounded-full px-0.5"
              >
                <span className={cn("block h-1.5 rounded-full transition-[width,background-color] duration-[260ms] ease-out-soft motion-reduce:transition-none", i === current ? "w-4 bg-ink-64" : "w-1.5 bg-rule")} />
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={wanted ? "Pause customer logos" : "Play customer logos"}
            onClick={() => setChosen(!wanted)}
            className="hit-area text-ink-3 hover:text-foreground"
          >
            {wanted ? <PauseIcon /> : <PlayIcon />}
          </Button>
        </div>
      )}
    </div>
  )
}

export { LogoCarousel }
export type { LogoCarouselProps }
