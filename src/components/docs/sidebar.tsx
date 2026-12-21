"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useSyncExternalStore, type KeyboardEvent } from "react"
import {
  BlocksIcon, BookOpenIcon, CheckIcon, ChevronsUpDownIcon, GalleryVerticalEndIcon,
  LayoutDashboardIcon, LayoutGridIcon, MessagesSquareIcon, PanelsTopLeftIcon,
  ShapesIcon, SwatchBookIcon, type LucideIcon,
} from "lucide-react"
import type { Tier } from "@/catalog/types"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { followHash } from "./follow-hash"
import { GUIDES } from "./guides"
import { Logo } from "./logo"
import { byCategory, type SidebarGroup } from "./nav"

const symbols: Record<Tier, LucideIcon> = {
  ai: MessagesSquareIcon,
  generative: GalleryVerticalEndIcon,
  base: BlocksIcon,
  template: PanelsTopLeftIcon,
  dashboard: LayoutDashboardIcon,
  section: ShapesIcon,
  foundation: SwatchBookIcon,
}

function SectionIcon({ tier }: { tier: Tier }) {
  const Icon = symbols[tier]
  return <Icon aria-hidden className="size-4 text-signal" />
}

type Row = { title: string; href: string; icon?: LucideIcon }
type Section = { heading?: string; rows: Row[] }

const directory: Row = { title: "All components", href: "/components", icon: LayoutGridIcon }
const guides: Row = { title: "Guides", href: GUIDES[0].href, icon: BookOpenIcon }

function sectionsFor(group: SidebarGroup): Section[] {
  const overview = { title: "Overview", href: group.href, icon: LayoutGridIcon }
  // Omit category headings when most would introduce just one link.
  const categories = byCategory(group.items)
  const runs = group.grouped && categories.length * 2 <= group.items.length
    ? categories
    : [{ category: undefined, items: group.items }]
  return [
    { rows: [overview] },
    ...runs.map(({ category, items }) => ({
      heading: category === "Composer" ? "Chat input" : category === "Thread" ? "Conversation" : category,
      rows: items.map((item) => ({ href: `/components/${item.name}`, title: item.title })),
    })),
  ]
}

function walk(event: KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
  const rows = [...event.currentTarget.querySelectorAll("a")]
  const index = rows.indexOf(document.activeElement as HTMLAnchorElement)
  if (index < 0) return
  event.preventDefault()
  const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 }[event.key] ?? index
  rows[Math.max(0, Math.min(rows.length - 1, next))].focus()
}

const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener)
  return () => window.removeEventListener("hashchange", listener)
}
const readHash = () => window.location.hash

export function SidebarNav({ groups, onNavigate }: { groups: SidebarGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  const hash = useSyncExternalStore(subscribe, readHash, () => "")
  const path = pathname === "/components" ? pathname + hash : pathname
  const active = groups.find((group) =>
    group.href === path || group.items.some((item) => pathname === `/components/${item.name}`)
  )
  const libraries = groups.map(({ tier, title, href }) => ({ title, href, icon: symbols[tier] }))
  const sections: Section[] = active ? sectionsFor(active) : [
    { heading: "Getting started", rows: GUIDES },
    { heading: "Library", rows: [directory, ...libraries] },
  ]
  const list = useRef<HTMLElement>(null)

  // Measure within the scroll pane so revealing a page never moves the document.
  useEffect(() => {
    const pane = list.current
    if (!pane) return
    const reveal = () => {
      const current = pane.querySelector<HTMLElement>('[aria-current="page"]')
      if (!current || !pane.clientHeight) return
      const top = current.offsetTop
      if (top < pane.scrollTop || top + current.offsetHeight > pane.scrollTop + pane.clientHeight) {
        pane.scrollTop = top - (pane.clientHeight - current.offsetHeight) / 2
      }
    }
    const observer = new ResizeObserver(reveal)
    observer.observe(pane)
    reveal()
    return () => observer.disconnect()
  }, [path])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {active && (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label={`Switch section, ${active.title}`}
            className="focus-ring mx-4 flex h-10 shrink-0 items-center gap-2.5 rounded-sm bg-card px-3 text-label font-medium shadow-ring transition-colors duration-[160ms] hover:bg-wash-faint"
          >
            <SectionIcon tier={active.tier} />
            {active.title}
            <ChevronsUpDownIcon aria-hidden className="ml-auto size-4 text-ink-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent aria-label="Switch section">
            {[guides, directory, ...libraries].map(({ href, title, icon: Symbol }) => (
              <DropdownMenuItem key={href} render={<Link href={href} onClick={onNavigate} />}>
                {Symbol && <Symbol aria-hidden />}
                {title}
                {href === active.href && <CheckIcon aria-hidden className="ml-auto" />}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <nav
        ref={list}
        key={active?.tier ?? "directory"}
        aria-label="Documentation"
        onKeyDown={walk}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1 pb-8 [scrollbar-width:thin]"
      >
        {sections.map(({ heading, rows }) => (
          <div key={heading ?? rows[0].href} className="mb-5 last:mb-0">
            {heading && <h2 className="mb-1.5 px-3 text-label font-medium text-foreground">{heading}</h2>}
            <ul>
              {rows.map(({ href, title, icon: RowIcon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={(event) => {
                      if (href.includes("#")) followHash(event)
                      onNavigate?.()
                    }}
                    aria-current={path === href ? "page" : undefined}
                    className={cn(
                      "focus-ring flex min-h-9 items-center gap-2.5 rounded-sm px-3 py-1.5 text-label text-ink-64 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground pointer-coarse:min-h-11",
                      path === href && "bg-signal/10 font-medium text-signal hover:bg-signal/10 hover:text-signal"
                    )}
                  >
                    {RowIcon && <RowIcon aria-hidden className="size-4 shrink-0" />}
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  )
}

export function DocsSidebar({ groups }: { groups: SidebarGroup[] }) {
  return (
    <aside className="sticky top-0 hidden h-svh w-[272px] shrink-0 flex-col bg-wash-faint lg:flex">
      <div className="mb-4 flex h-14 shrink-0 items-center px-5"><Logo /></div>
      <SidebarNav groups={groups} />
    </aside>
  )
}
