"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export type TocEntry = { id: string; title: string; depth?: number }

// The active entry is the last section whose top has passed just under the sticky top bar.
const OFFSET = 96

export function Toc({ entries }: { entries: TocEntry[] }) {
  const [active, setActive] = useState<string | undefined>(entries[0]?.id)
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let current = entries[0]?.id
      for (const entry of entries) {
        const element = document.getElementById(entry.id)
        if (element && element.getBoundingClientRect().top <= OFFSET) current = entry.id
      }
      setActive(atBottom ? entries.at(-1)?.id : current)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [entries])
  if (!entries.length) return null
  return (
    <nav aria-label="On this page" className="sticky top-24 -mx-1.5 hidden max-h-[calc(100svh-8rem)] w-[212px] shrink-0 flex-col gap-2 self-start overflow-y-auto px-1.5 pb-1.5 xl:flex">
      <p className="text-ui font-medium">On this page</p>
      <ul className="flex flex-col gap-1.5">
        {entries.map((entry) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              aria-current={active === entry.id ? "location" : undefined}
              className={cn(
                "focus-ring block rounded-dot text-ui font-normal text-muted-foreground transition-colors duration-[160ms] hover:text-foreground",
                entry.depth && "pl-3",
                active === entry.id && "font-medium text-foreground"
              )}
            >
              {entry.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
