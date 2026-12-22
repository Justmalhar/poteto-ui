"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react"
import {
  BlocksIcon, BookOpenIcon, CheckIcon, ChevronRightIcon, ChevronsUpDownIcon, GalleryVerticalEndIcon,
  LayoutDashboardIcon, LayoutGridIcon, MessagesSquareIcon, PanelsTopLeftIcon,
  ShapesIcon, SparkleIcon, SwatchBookIcon, type LucideIcon,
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

// A row with a tier can open that section in place, without leaving the page.
type Row = { title: string; href: string; icon?: LucideIcon; tier?: Tier }
type Section = { heading?: string; fold?: boolean; rows: Row[] }

const directory: Row = { title: "All components", href: "/components", icon: LayoutGridIcon }
const icons: Row = { title: "Icons", href: "/components/icons", icon: SparkleIcon }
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
      fold: Boolean(category),
      heading: category === "Composer" ? "Chat input" : category === "Thread" ? "Conversation" : category,
      rows: items.map((item) => ({ href: `/components/${item.name}`, title: item.title })),
    })),
  ]
}

function walk(event: KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return
  const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("a, button, summary")].filter((row) => row.checkVisibility())
  const index = rows.indexOf(document.activeElement as HTMLElement)
  if (index < 0) return
  event.preventDefault()
  const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: rows.length - 1 }[event.key] ?? index
  rows[Math.max(0, Math.min(rows.length - 1, next))].focus()
}

const ROW =
  "focus-ring flex min-h-9 w-full items-center gap-2.5 rounded-sm px-3 py-1.5 text-left text-label text-ink-64 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground pointer-coarse:min-h-11"

// A long section folds to its category names. The category of the current page is open (the first one on
// the overview), and one the reader opens stays open while they move between pages.
function Fold({ heading, current, first, children }: { heading: string; current: boolean; first: boolean; children: ReactNode }) {
  const [start] = useState(current || first)
  const box = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (current && box.current) box.current.open = true
  }, [current])
  return (
    <details ref={box} open={start} className="group/fold mb-1 open:mb-4">
      <summary className={cn(ROW, "cursor-default list-none font-medium text-foreground select-none [&::-webkit-details-marker]:hidden")}>
        {heading}
        <ChevronRightIcon
          aria-hidden
          className="ml-auto size-3.5 text-ink-3 transition-[rotate] duration-[160ms] ease-out-soft group-open/fold:rotate-90 motion-reduce:transition-none"
        />
      </summary>
      {children}
    </details>
  )
}

const subscribe = (listener: () => void) => {
  window.addEventListener("hashchange", listener)
  return () => window.removeEventListener("hashchange", listener)
}
const readHash = () => window.location.hash

// In the mobile sheet (onNavigate is set) choosing a section shows it there, so a component is one more tap away
// and not one more page load.
export function SidebarNav({ groups, onNavigate }: { groups: SidebarGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  const hash = useSyncExternalStore(subscribe, readHash, () => "")
  const path = pathname === "/components" ? pathname + hash : pathname
  const [browsed, setBrowsed] = useState<Tier>()
  const active = groups.find((group) =>
    browsed ? group.tier === browsed : group.href === path || group.items.some((item) => pathname === `/components/${item.name}`)
  )
  const libraries: Row[] = groups.map(({ tier, title, href }) => ({ title, href, icon: symbols[tier], tier: onNavigate && tier }))
  const sections: Section[] = active ? sectionsFor(active) : [
    { heading: "Getting started", rows: GUIDES },
    { heading: "Library", rows: [directory, ...libraries, icons] },
  ]
  const onPage = sections.some(({ rows }) => rows.some(({ href }) => href === path && href !== active?.href))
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
            className="focus-ring mx-4 flex h-10 shrink-0 items-center gap-2.5 rounded-sm bg-card px-3 text-label font-medium shadow-ring transition-colors duration-[160ms] hover:bg-wash-faint pointer-coarse:h-11"
          >
            <SectionIcon tier={active.tier} />
            {active.title}
            <ChevronsUpDownIcon aria-hidden className="ml-auto size-4 text-ink-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent aria-label="Switch section">
            {[guides, directory, ...libraries].map(({ href, title, icon: Symbol, tier }) => (
              <DropdownMenuItem key={href} {...(tier ? { onClick: () => setBrowsed(tier) } : { render: <Link href={href} onClick={onNavigate} /> })}>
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
        {sections.map(({ heading, fold, rows }, index) => {
          const list = (
            <ul>
              {rows.map(({ href, title, icon: RowIcon, tier }) => (
                <li key={href}>
                  {tier ? (
                    <button type="button" onClick={() => setBrowsed(tier)} className={ROW}>
                      {RowIcon && <RowIcon aria-hidden className="size-4 shrink-0" />}
                      {title}
                      <ChevronRightIcon aria-hidden className="ml-auto size-3.5 text-ink-3" />
                    </button>
                  ) : (
                    <Link
                      href={href}
                      onClick={(event) => {
                        if (href.includes("#")) followHash(event)
                        onNavigate?.()
                      }}
                      aria-current={path === href ? "page" : undefined}
                      className={cn(ROW, path === href && "bg-signal/10 font-medium text-signal hover:bg-signal/10 hover:text-signal")}
                    >
                      {RowIcon && <RowIcon aria-hidden className="size-4 shrink-0" />}
                      {title}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )
          if (fold && heading) {
            return (
              <Fold key={heading} heading={heading} current={rows.some((row) => row.href === path)} first={!onPage && index === 1}>
                {list}
              </Fold>
            )
          }
          return (
            <div key={heading ?? rows[0].href} className="mb-5 last:mb-0">
              {heading && <h2 className="mb-1.5 px-3 text-label font-medium text-foreground">{heading}</h2>}
              {list}
            </div>
          )
        })}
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
