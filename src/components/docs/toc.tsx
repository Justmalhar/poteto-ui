"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"

export function Toc({ entries }: { entries: { id: string; title: string; depth?: number }[] }) {
  const [active, setActive] = useState(entries[0]?.id)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (records) => {
        const visible = records.filter((record) => record.isIntersecting)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: "-80px 0px -60% 0px" }
    )
    for (const entry of entries) {
      const element = document.getElementById(entry.id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [entries])
  return (
    <nav aria-label="On this page" className="sticky top-24 hidden w-[200px] shrink-0 flex-col gap-2 self-start xl:flex">
      <p className="text-ui font-medium">On this page</p>
      <ul className="flex flex-col gap-1.5">
        {entries.map((entry) => (
          <li key={entry.id}>
            <a
              href={`#${entry.id}`}
              className={cn(
                "block text-ui text-muted-foreground transition-colors duration-[160ms] hover:text-foreground",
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
