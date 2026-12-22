"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { Tabs } from "@base-ui/react/tabs"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ArrowUpRightIcon } from "lucide-react"
import { Demo } from "@/components/docs/demo"
import { LiveMount } from "./live-mount"

export type RunControlPart = { slug: string; name: string; title: string; text: string }

const SPRING = { type: "spring", stiffness: 260, damping: 30, mass: 0.9 } as const

// Picking a line lifts its component into the stage, and the last one falls back into it.
export function RunControl({ parts, children }: { parts: RunControlPart[]; children: ReactNode }) {
  const [active, setActive] = useState(parts[0].slug)
  const reduce = useReducedMotion()
  const part = parts.find((entry) => entry.slug === active) ?? parts[0]

  return (
    <Tabs.Root
      orientation="vertical"
      value={active}
      onValueChange={(value) => setActive(String(value))}
      className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
    >
      <div className="flex min-w-0 flex-col gap-8 md:gap-10">
        {children}
        <Tabs.List aria-label="Ways to steer a run" className="flex flex-col">
          {parts.map((entry) => (
            <Tabs.Tab
              key={entry.slug}
              value={entry.slug}
              className="group focus-ring -mx-3 rounded-lg px-3 py-2.5 text-left text-ink-52 transition-colors duration-[220ms] hover:text-foreground data-active:text-foreground"
            >
              <span className="block font-display text-[clamp(1.375rem,2.1vw,1.75rem)]/[1.15] font-semibold tracking-[-0.035em]">{entry.title}</span>
              <span className="grid grid-rows-[0fr] transition-[grid-template-rows,opacity] duration-[260ms] ease-fold not-group-data-active:opacity-0 group-data-active:grid-rows-[1fr] motion-reduce:transition-none">
                <span className="overflow-hidden">
                  <span className="block max-w-[26rem] pt-2 text-title/6 font-normal text-pretty text-muted-foreground">{entry.text}</span>
                </span>
              </span>
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </div>
      <Tabs.Panel value={active} tabIndex={-1} className="relative min-w-0 overflow-clip rounded-xl bg-stage outline-none">
        <Link
          href={`/components/${part.slug}`}
          className="focus-ring absolute top-4 right-4 z-1 inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-ui font-medium text-ink-64 hover:text-foreground"
        >
          {part.name} <ArrowUpRightIcon aria-hidden className="size-4" />
        </Link>
        <LiveMount className="grid h-[720px] grid-cols-[minmax(0,1fr)] perspective-[1400px] sm:h-[660px]">
          <AnimatePresence initial={false}>
            <motion.div
              key={active}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 140, rotateX: -24, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -48, rotateX: 10, scale: 0.88 }}
              transition={reduce ? { duration: 0.16 } : SPRING}
              className="col-start-1 row-start-1 flex min-w-0 items-center justify-center p-3 pt-14 sm:px-[max(2rem,calc(50%-18.5rem))] sm:pb-6"
            >
              <Demo id={`${active}/${active}-1`} />
            </motion.div>
          </AnimatePresence>
        </LiveMount>
      </Tabs.Panel>
    </Tabs.Root>
  )
}
