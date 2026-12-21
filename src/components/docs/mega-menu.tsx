"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRightIcon, BookOpenIcon, PaletteIcon, ShapesIcon } from "lucide-react"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import type { Tier } from "@/catalog/types"
import { cn } from "@/lib/utils"
import { DemoThumbnail } from "./demo-thumbnail"
import { followHash } from "./follow-hash"
import { GUIDES } from "./guides"
import { byCategory, featured, slug, type NavItem, type SidebarGroup } from "./nav"
import { ScreenThumbnail } from "./screen-thumbnail"

// Tier menus share the top bar with a direct link to the icon gallery.
export const NAV_ENTRIES: { label: string; tiers: Tier[] }[] = [
  { label: "Components", tiers: ["ai", "generative", "base"] },
  { label: "Templates", tiers: ["template"] },
  { label: "Dashboards", tiers: ["dashboard"] },
  { label: "Sections", tiers: ["section"] },
]

// Index pages of an entry's tiers (a #section of /components does not count), so the entry reads as current there.
const entryHrefs = (groups: SidebarGroup[]) => groups.filter((group) => !group.href.includes("#")).map((group) => group.href)

export function MegaMenu({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname()
  const icons = pathname === "/components/icons"
  const current = (tiers: SidebarGroup[]) =>
    entryHrefs(tiers).includes(pathname) ||
    (!icons && tiers.some((group) => group.items.some((item) => pathname === `/components/${item.name}`)))
  const foundations = groups.find((group) => group.tier === "foundation")

  return (
    <NavigationMenu aria-label="Main">
      <NavigationMenuList className="gap-0.5">
        {NAV_ENTRIES.map((entry) => {
          const tiers = entry.tiers.flatMap((tier) => groups.find((group) => group.tier === tier) ?? [])
          if (!tiers.length) return null
          return (
            <NavigationMenuItem key={entry.label} value={entry.label}>
              <NavigationMenuTrigger data-current={current(tiers) || (entry.label === "Components" && pathname === "/components") || undefined} className="px-2 text-label data-current:bg-wash data-current:text-foreground xl:px-3">
                {entry.label}
              </NavigationMenuTrigger>
              <NavigationMenuContent>{tiers.length > 1 ? <MultiTierPanel tiers={tiers} /> : <TierPanel group={tiers[0]} />}</NavigationMenuContent>
            </NavigationMenuItem>
          )
        })}
        <NavigationMenuItem value="Icons">
          <NavigationMenuLink
            active={icons}
            render={<Link href="/components/icons" />}
            className={cn(navigationMenuTriggerStyle(), "px-2 py-0 text-label data-active:bg-wash data-active:text-foreground xl:px-3")}
          >
            Icons
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem value="Docs">
          <NavigationMenuTrigger
            data-current={pathname.startsWith("/docs") || (foundations && current([foundations])) || undefined}
            className="px-2 text-label data-current:bg-wash data-current:text-foreground xl:px-3"
          >
            Docs
          </NavigationMenuTrigger>
          <NavigationMenuContent>
            <DocsPanel foundations={foundations} />
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  )
}

function PanelLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <NavigationMenuLink
      closeOnClick
      active={pathname === href}
      render={<Link href={href} onClick={followHash} />}
      className={className}
    >
      {children}
    </NavigationMenuLink>
  )
}

// Grouped tiers list their categories; a short flat tier lists its items instead.
function CategoryList({ group }: { group: SidebarGroup }) {
  const rows = group.grouped
    ? byCategory(group.items).map((run) => ({ key: run.category, href: `${group.href.split("#")[0]}#${slug(run.category)}`, title: run.category }))
    : group.items.map((item) => ({ key: item.name, href: `/components/${item.name}`, title: item.title }))
  return (
    <ul className="flex flex-col">
      {rows.map((row) => (
        <li key={row.key}>
          <PanelLink href={row.href} className="h-8 justify-between px-2.5 py-0">
            <span className="truncate">{row.title}</span>
          </PanelLink>
        </li>
      ))}
    </ul>
  )
}

function TierHeading({ group }: { group: SidebarGroup }) {
  return (
    <PanelLink href={group.href} className="flex-col items-start gap-1 px-2.5 py-2">
      <span className="flex w-full items-baseline gap-2">
        <span className="text-label font-medium">{group.title}</span>
      </span>
      <span className="line-clamp-2 text-caption font-normal text-muted-foreground">{group.blurb}</span>
    </PanelLink>
  )
}

function BrowseAll({ group }: { group: SidebarGroup }) {
  return (
    <PanelLink href={group.href} className="mt-auto h-8 gap-1.5 px-2.5 py-0 font-medium">
      View all {group.items.length}<span className="sr-only"> {group.title}</span>
      <ArrowRightIcon aria-hidden className="size-3.5" />
    </PanelLink>
  )
}

function Preview({ item, className }: { item: NavItem; className?: string }) {
  if (!item.demo) return null
  return (
    <div className={cn("overflow-hidden rounded-sm", item.wide ? "bg-background shadow-ring" : item.tier === "base" ? "bg-card shadow-ring" : "bg-stage", className)}>
      {item.wide ? <ScreenThumbnail id={item.demo} fill={item.screen} /> : <DemoThumbnail id={item.demo} />}
    </div>
  )
}

// A preview can hold links of its own, so it never sits inside the anchor: the tile is a box, and its
// link stretches over the whole tile with an ::after overlay. The tile takes the hover and focus.
const TILE_LINK =
  "static flex-col items-start gap-0.5 p-0 px-0.5 hover:bg-transparent focus:bg-transparent focus-visible:shadow-none data-active:bg-transparent after:absolute after:inset-0 after:rounded-sm"

function Tile({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative flex flex-col gap-2 rounded-sm p-2 transition-[background-color,box-shadow] duration-[160ms] ease-out-soft has-[a:hover]:bg-wash has-[a:focus-visible]:shadow-focus motion-reduce:transition-none", className)}>
      {children}
    </div>
  )
}

function FeatureCard({ item }: { item: NavItem }) {
  return (
    <Tile>
      <Preview item={item} className={item.wide ? undefined : "h-[120px]"} />
      <PanelLink href={`/components/${item.name}`} className={TILE_LINK}>
        <span className="flex items-center gap-1.5 font-medium">
          <span className="truncate">{item.title}</span>
        </span>
        <span className="line-clamp-1 text-caption font-normal text-muted-foreground">{item.description}</span>
      </PanelLink>
    </Tile>
  )
}

function TierPanel({ group }: { group: SidebarGroup }) {
  const picks = featured(group.items, group.items.some((item) => item.wide) ? 2 : 3)
  return (
    <div className="grid w-[min(720px,calc(100vw-2rem))] grid-cols-[220px_1fr] gap-1.5">
      <div className="flex flex-col gap-1">
        <TierHeading group={group} />
        <CategoryList group={group} />
        <BrowseAll group={group} />
      </div>
      <div className="flex flex-col gap-1 rounded-md bg-wash-faint p-1.5">
        <p className="px-2 pt-1.5 text-caption text-muted-foreground">Featured</p>
        <ul className={cn("grid gap-1", picks.length > 2 ? "grid-cols-3" : "grid-cols-2")}>
          {picks.map((item) => (
            <li key={item.name} className="min-w-0">
              <FeatureCard item={item} />
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function MultiTierPanel({ tiers }: { tiers: SidebarGroup[] }) {
  return (
    <div className="flex max-h-[calc(100svh-6rem)] w-[min(840px,calc(100vw-2rem))] flex-col gap-1.5 overflow-y-auto overscroll-contain">
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }}>
        {tiers.map((group) => {
          const pick = group.items.find((item) => ["voice-orb", "stock-card", "chart"].includes(item.name)) ?? featured(group.items, 1)[0]
          return (
            <div key={group.tier} className="flex min-w-0 flex-col gap-1">
              {pick && (
                <Tile className="gap-1.5 p-1.5">
                  <Preview item={pick} className="h-[104px]" />
                  <PanelLink href={`/components/${pick.name}`} className={cn(TILE_LINK, "truncate px-1 text-caption text-muted-foreground")}>
                    <span className="truncate">
                      {pick.title}
                    </span>
                  </PanelLink>
                </Tile>
              )}
              <TierHeading group={group} />
              <CategoryList group={group} />
              <BrowseAll group={group} />
            </div>
          )
        })}
      </div>
      <PanelLink href="/components" className="h-10 justify-between bg-wash-faint px-3 py-0">
        <span className="flex items-center gap-2 font-medium">
          <ShapesIcon />
          View all components
        </span>
        <ArrowRightIcon aria-hidden className="size-3.5" />
      </PanelLink>
    </div>
  )
}

function DocsPanel({ foundations }: { foundations?: SidebarGroup }) {
  return (
    <div className="grid w-[min(560px,calc(100vw-2rem))] grid-cols-2 gap-1.5">
      <div className="flex flex-col gap-1">
        <p className="px-2.5 pt-2 pb-1 text-caption text-muted-foreground">Getting started</p>
        {GUIDES.map((guide) => (
          <PanelLink key={guide.href} href={guide.href} className="items-start">
            <BookOpenIcon className="mt-px" />
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">{guide.title}</span>
              <span className="text-caption font-normal text-muted-foreground">{guide.description}</span>
            </span>
          </PanelLink>
        ))}
      </div>
      {foundations && (
        <div className="flex flex-col gap-1 rounded-md bg-wash-faint p-1.5">
          <p className="flex items-baseline gap-2 px-2.5 pt-1.5 pb-1 text-caption text-muted-foreground">
            {foundations.title}
          </p>
          {foundations.items.map((item) => (
            <PanelLink key={item.name} href={`/components/${item.name}`} className="h-8 py-0">
              <PaletteIcon />
              {item.title}
            </PanelLink>
          ))}
        </div>
      )}
    </div>
  )
}
