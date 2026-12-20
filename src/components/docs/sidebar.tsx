"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { RELEASE_BADGE, TIER_CATEGORIES, type Release, type Tier } from "@/catalog/types"
import { GUIDES } from "./guides"
import { SearchButton } from "./search"

export type SidebarGroup = {
  tier: string
  title: string
  items: { name: string; title: string; description: string; release: Release; category: string }[]
}

type Section = { id: string; title: string; links: { href: string; title: string; badge?: "New" | "Soon" | null; heading?: string }[] }

export function SidebarNav({ groups, onNavigate }: { groups: SidebarGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  const [closed, setClosed] = useState<Record<string, boolean>>({})
  const sections: Section[] = [
    { id: "start", title: "Getting started", links: [...GUIDES, { href: "/components", title: "All components" }] },
    ...groups.map((group) => ({
      id: group.tier,
      title: group.title,
      links: group.items.map((item, index) => ({
        href: `/components/${item.name}`,
        title: item.title,
        badge: RELEASE_BADGE[item.release],
        heading: TIER_CATEGORIES[group.tier as Tier] && item.category !== group.items[index - 1]?.category ? item.category : undefined,
      })),
    })),
  ]
  return (
    <nav aria-label="Documentation" className="flex flex-col gap-5">
      {sections.map((section) => {
        const open = !closed[section.id]
        return (
          <div key={section.id} className="flex flex-col gap-1">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setClosed((state) => ({ ...state, [section.id]: open }))}
              className="focus-ring flex h-7 items-center justify-between rounded-sm px-3 text-caption font-medium tracking-[0.04em] text-muted-foreground uppercase"
            >
              {section.title}
              <ChevronDownIcon className={cn("size-3.5 transition-transform duration-[220ms] ease-out-soft motion-reduce:transition-none", !open && "-rotate-90")} />
            </button>
            {open && (
              <ul className="ml-4 flex flex-col gap-px border-l border-rule pl-2">
                {section.links.map((link) => {
                  const active = pathname === link.href
                  return (
                    <li key={link.href}>
                      {link.heading && <p className="px-3 pt-3 pb-1 text-meta font-medium text-ink-52">{link.heading}</p>}
                      <Link
                        href={link.href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "focus-ring flex h-[34px] items-center justify-between rounded-sm px-3 text-ui font-normal transition-colors duration-[160ms] hover:bg-card/60",
                          active && "bg-card font-medium hover:bg-card"
                        )}
                      >
                        {link.title}
                        {link.badge === "New" && <Badge variant="outline">New</Badge>}
                        {link.badge === "Soon" && <span className="text-meta text-muted-foreground">Soon</span>}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}

export function Logo({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" onClick={onNavigate} className="focus-ring flex h-9 w-fit items-center gap-2 rounded-full px-2 font-display text-title font-semibold">
      <span aria-hidden className="grid size-6 place-items-center rounded-full bg-primary text-meta text-primary-foreground">P</span>
      Poteto UI
    </Link>
  )
}

export function DocsSidebar({ groups }: { groups: SidebarGroup[] }) {
  return (
    <aside className="sticky top-0 hidden h-svh w-[288px] shrink-0 p-3 lg:block">
      <div className="flex h-full flex-col rounded-xl bg-stage">
        <div className="flex flex-col gap-3 p-3">
          <Logo />
          <SearchButton />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
          <SidebarNav groups={groups} />
        </div>
      </div>
    </aside>
  )
}
