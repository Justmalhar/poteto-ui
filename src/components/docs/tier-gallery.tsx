"use client"

import Link from "next/link"
import { useSyncExternalStore } from "react"
import { ArrowRightIcon } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import type { NavItem } from "./nav"
import { ShowcaseCard } from "./showcase-card"

export type GallerySection = {
  id: string
  title: string
  highlights?: string[]
  blurb?: string
  href?: string
  runs: { category?: string; items: NavItem[] }[]
}

// The filter lives in the URL hash, so a mega menu or sidebar link to #category opens the gallery
// already narrowed. The server snapshot is empty: the prerender shows everything and hydrates to match.
const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener)
  return () => window.removeEventListener("hashchange", listener)
}
const readHash = () => window.location.hash.slice(1)

function setHash(id: string) {
  history.replaceState(history.state, "", id ? `#${id}` : window.location.pathname + window.location.search)
  window.dispatchEvent(new HashChangeEvent("hashchange"))
}

const count = (section: GallerySection) => section.runs.reduce((sum, run) => sum + run.items.length, 0)

function visibleRuns(section: GallerySection, overview: boolean): GallerySection["runs"] {
  if (!overview || !section.highlights) return section.runs
  const items = section.runs.flatMap((run) => run.items)
  return [{ items: section.highlights.flatMap((slug) => items.find((item) => item.name === slug) ?? []) }]
}

export function TierGallery({ sections, label }: { sections: GallerySection[]; label: string }) {
  const hash = useSyncExternalStore(subscribe, readHash, () => "")
  const active = sections.some((section) => section.id === hash) ? hash : "all"

  return (
    <div className="@container flex w-full flex-col gap-9">
      {sections.length > 1 && (
        <div className="sticky top-14 z-20 -mx-4 bg-background/80 px-4 backdrop-blur-md py-2.5 md:-mx-8 md:px-8">
          <Tabs value={active} onValueChange={(value) => setHash(value === "all" ? "" : String(value))}>
            <TabsList aria-label={label} className="no-scrollbar max-w-full justify-start overflow-x-auto">
              {[{ id: "all", title: sections.some((section) => section.highlights) ? "Overview" : "All" }, ...sections].map((chip) => (
                <TabsTrigger key={chip.id} value={chip.id} className="flex-none gap-1.5">
                  {chip.title}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      )}
      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          hidden={active !== "all" && active !== section.id}
          className="flex scroll-mt-32 flex-col gap-5 animate-in fade-in-0 duration-[260ms] ease-out-soft motion-reduce:animate-none"
        >
          <header className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
            <h2 className="text-heading font-medium">{section.title}</h2>
            {section.blurb && <p className="col-span-full row-start-2 text-label font-normal text-muted-foreground">{section.blurb}</p>}
            {section.href && (
              <Link
                href={section.href}
                className="focus-ring col-start-2 row-start-1 flex h-8 items-center gap-1 rounded-full bg-wash-faint px-3 text-ui font-medium text-ink-64 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground"
              >
                View all {count(section)}<span className="sr-only"> {section.title}</span>
                <ArrowRightIcon aria-hidden className="size-3.5" />
              </Link>
            )}
          </header>
          {visibleRuns(section, active === "all").map((run, index) => (
            <div key={run.category ?? index} className="flex flex-col gap-3">
              {run.category && <h3 className="text-label font-medium text-ink-64">{run.category}</h3>}
              <div className={cn("grid gap-4", run.items.every((item) => item.wide) ? "@2xl:grid-cols-2" : "@xl:grid-cols-2 @4xl:grid-cols-3")}>
                {run.items.map((item) => (
                  <ShowcaseCard key={item.name} item={item} />
                ))}
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  )
}
