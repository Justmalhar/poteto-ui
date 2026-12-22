"use client"

import { useRef, type ReactNode } from "react"
import { motion, useScroll, useTransform, type MotionValue } from "motion/react"
import { Demo } from "@/components/docs/demo"
import { cn } from "@/lib/utils"
import { LiveMount } from "./live-mount"

// Each column travels its own distance while the wall crosses the screen, so the columns read as depths.
const COLUMNS = [
  { travel: [60, -420], className: "", cards: ["route-card", "news-brief", "order-status"] },
  { travel: [-80, -760], className: "max-sm:hidden", cards: ["chart-answer", "product-card", "event-card"] },
  { travel: [120, -520], className: "max-lg:hidden", cards: ["weather-card", "recipe-card", "table-answer"] },
  { travel: [0, -880], className: "max-2xl:hidden", cards: ["place-card", "stock-card", "flight-card"] },
]

function Column({ progress, travel, cards, className }: { progress: MotionValue<number>; travel: number[]; cards: string[]; className: string }) {
  const y = useTransform(progress, [0, 1], travel)
  return (
    <motion.div style={{ y }} className={cn("flex w-full max-w-[420px] min-w-0 flex-1 flex-col gap-5 motion-reduce:transform-none!", className)}>
      {cards.map((slug) => (
        <LiveMount key={slug} className="min-h-80 rounded-xl bg-card shadow-ring">
          <Demo id={`${slug}/${slug}-1`} />
        </LiveMount>
      ))}
    </motion.div>
  )
}

export function AnswerWall({ children }: { children: ReactNode }) {
  const wall = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: wall, offset: ["start end", "end start"] })
  return (
    <section ref={wall} aria-labelledby="answers" className="relative z-1 -mt-7 overflow-clip rounded-t-xl bg-stage pt-24 md:pt-36">
      <div className="mx-auto max-w-[1248px] px-5 md:px-8">{children}</div>
      <div className="mt-14 h-[980px] overflow-clip mask-t-from-95% mask-b-from-80% md:h-[1080px]">
        <div className="mx-auto flex max-w-[1780px] justify-center gap-5 px-5 pt-6 md:px-8">
          {COLUMNS.map((column) => (
            <Column key={column.cards[0]} progress={scrollYProgress} {...column} />
          ))}
        </div>
      </div>
    </section>
  )
}
