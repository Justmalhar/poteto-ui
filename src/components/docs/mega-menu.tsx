"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu"
import { ArrowRightIcon, BookOpenIcon, PaletteIcon, ShapesIcon } from "lucide-react"
import {
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import type { Tier } from "@/catalog/types"
import { cn } from "@/lib/utils"
import { followHash } from "./follow-hash"
import { GUIDES } from "./guides"
import { byCategory, featured, slug, type SidebarGroup } from "./nav"
import "./menu-art/menu-art.css"

const ENTRIES: { label: string; tiers: Tier[] }[] = [
  { label: "Components", tiers: ["ai", "generative", "base"] },
  { label: "Templates", tiers: ["template"] },
  { label: "Dashboards", tiers: ["dashboard"] },
  { label: "Sections", tiers: ["section"] },
]

// The picture that stands for each tier in the Components panel.
const COVER: Partial<Record<Tier, string>> = { ai: "composer", generative: "flight-card", base: "chart" }

const TRIGGER = "px-2 text-label data-current:bg-wash data-current:text-foreground xl:px-2.5"
// Every panel shares one width and one place, so moving along the bar swaps what is inside and nothing else.
// With its 6px padding a panel is 720px, the room between the sidebar and the window edge at 1024px.
const PANEL = "w-[min(708px,calc(100vw-2rem))]"
const SLIDE =
  "data-starting-style:data-[activation-direction=left]:-translate-x-4 data-starting-style:data-[activation-direction=right]:translate-x-4 data-ending-style:data-[activation-direction=left]:translate-x-4 data-ending-style:data-[activation-direction=right]:-translate-x-4"

export function MegaMenu({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname()
  const [list, setList] = useState<HTMLUListElement | null>(null)
  const [near, setNear] = useState(false)
  const icons = pathname === "/components/icons"
  const holds = (group: SidebarGroup) =>
    pathname === group.href || (!icons && group.items.some((item) => pathname === `/components/${item.name}`))
  const foundations = groups.find((group) => group.tier === "foundation")
  const entries = ENTRIES.map(({ label, tiers }) => ({ label, tiers: tiers.flatMap((tier) => groups.find((group) => group.tier === tier) ?? []) }))

  const item = (label: string, current: boolean, panel: React.ReactNode) => (
    <NavigationMenuItem key={label} value={label}>
      <NavigationMenuTrigger data-current={current || undefined} aria-current={current || undefined} className={TRIGGER}>
        {label}
      </NavigationMenuTrigger>
      <NavigationMenuContent className={SLIDE}>{panel}</NavigationMenuContent>
    </NavigationMenuItem>
  )

  return (
    <NavigationMenuPrimitive.Root
      aria-label="Main"
      className="relative flex xl:-ml-0.5"
      onPointerEnter={() => setNear(true)}
      onFocus={() => setNear(true)}
    >
      <NavigationMenuList ref={setList} className="gap-0.5">
        {entries.map(({ label, tiers }) =>
          item(
            label,
            tiers.some(holds) || (label === "Components" && pathname === "/components"),
            tiers.length > 1 ? <ComponentsPanel tiers={tiers} /> : <ScreensPanel group={tiers[0]} />
          )
        )}
        <NavigationMenuItem value="Icons">
          <NavigationMenuLink
            active={icons}
            render={<Link href="/components/icons" />}
            className={cn(navigationMenuTriggerStyle(), TRIGGER, "py-0 data-active:bg-wash data-active:text-foreground")}
          >
            Icons
          </NavigationMenuLink>
        </NavigationMenuItem>
        {item("Docs", pathname.startsWith("/docs") || Boolean(foundations && holds(foundations)), <DocsPanel foundations={foundations} />)}
      </NavigationMenuList>
      <NavigationMenuPositioner anchor={list} />
      {/* The pictures start loading when the pointer reaches the bar, so they are there when a panel opens. */}
      {near && (
        <div aria-hidden className="absolute size-0 overflow-hidden">
          {entries.flatMap(({ tiers }) => tiers.flatMap((group) => (COVER[group.tier] ? [COVER[group.tier]] : featured(group.tier, group.items).map(({ name }) => name)))).map((name) => (
            <div key={name} data-menu-art={name} />
          ))}
        </div>
      )}
    </NavigationMenuPrimitive.Root>
  )
}

function PanelLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <NavigationMenuLink closeOnClick active={pathname === href} render={<Link href={href} onClick={followHash} />} className={className}>
      {children}
    </NavigationMenuLink>
  )
}

function Rows({ rows }: { rows: { href: string; title: string }[] }) {
  return (
    <ul className="flex flex-col">
      {rows.map(({ href, title }) => (
        <li key={href}>
          <PanelLink href={href} className="h-8 px-2.5 py-0">
            <span className="truncate">{title}</span>
          </PanelLink>
        </li>
      ))}
    </ul>
  )
}

function ViewAll({ group }: { group: SidebarGroup }) {
  return (
    <PanelLink href={group.href} className="mt-auto h-8 gap-1.5 px-2.5 py-0 font-medium">
      View all {group.items.length}
      <span className="sr-only"> {group.title}</span>
      <ArrowRightIcon aria-hidden className="size-3.5" />
    </PanelLink>
  )
}

function TierHeading({ group }: { group: SidebarGroup }) {
  return (
    <>
      <span className="text-label font-medium">{group.title}</span>
      <span className="line-clamp-2 text-caption font-normal text-muted-foreground">{group.blurb}</span>
    </>
  )
}

function Art({ name, className }: { name: string; className: string }) {
  return <span aria-hidden data-menu-art={name} className={cn("w-full rounded-xs bg-stage shadow-ring-inset", className)} />
}

// People know a component by its name, so this panel is mostly words: one picture per tier to say what
// the tier is, then the names most people want.
function ComponentsPanel({ tiers }: { tiers: SidebarGroup[] }) {
  return (
    <div className={cn(PANEL, "flex flex-col gap-1.5")}>
      <div className="grid grid-cols-3 grid-rows-[auto_1fr_auto] gap-x-1.5 gap-y-1">
        {tiers.map((group) => (
          <div key={group.tier} className="row-span-3 grid min-w-0 grid-rows-subgrid">
            <PanelLink href={group.href} className="flex-col items-start justify-start gap-0.5 p-1.5 pb-2 [&>:not([data-menu-art])]:px-1">
              <Art name={COVER[group.tier] ?? ""} className="mb-1.5 aspect-[464/216]" />
              <TierHeading group={group} />
            </PanelLink>
            <Rows rows={featured(group.tier, group.items).map((item) => ({ href: `/components/${item.name}`, title: item.title }))} />
            <ViewAll group={group} />
          </div>
        ))}
      </div>
      <PanelLink href="/components" className="h-10 justify-between bg-wash-faint px-2.5 py-0">
        <span className="flex items-center gap-2 font-medium">
          <ShapesIcon />
          View all components
        </span>
        <ArrowRightIcon aria-hidden className="size-3.5" />
      </PanelLink>
    </div>
  )
}

// People pick a screen by its look, so this panel is mostly pictures.
function ScreensPanel({ group }: { group: SidebarGroup }) {
  return (
    <div className={cn(PANEL, "grid grid-cols-[204px_1fr] gap-1.5")}>
      <div className="flex flex-col gap-1">
        <PanelLink href={group.href} className="flex-col items-start gap-1 px-2.5 py-2">
          <TierHeading group={group} />
        </PanelLink>
        <Rows rows={byCategory(group.items).map(({ category }) => ({ href: `${group.href}#${slug(category)}`, title: category }))} />
        <ViewAll group={group} />
      </div>
      <ul className="grid grid-cols-2 content-start gap-1 rounded-md bg-wash-faint p-1.5">
        {featured(group.tier, group.items).map((item) => (
          <li key={item.name}>
            <PanelLink href={`/components/${item.name}`} className="flex-col items-start gap-1.5 p-1.5">
              <Art name={item.name} className="aspect-[464/290]" />
              <span className="px-1 font-medium">{item.title}</span>
            </PanelLink>
          </li>
        ))}
      </ul>
    </div>
  )
}

function DocsPanel({ foundations }: { foundations?: SidebarGroup }) {
  return (
    <div className={cn(PANEL, "grid grid-cols-[1fr_204px] gap-1.5")}>
      <ul className="flex flex-col">
        {GUIDES.map((guide) => (
          <li key={guide.href}>
            <PanelLink href={guide.href} className="items-start">
              <BookOpenIcon className="mt-px" />
              <span className="flex flex-col gap-0.5">
                <span className="font-medium">{guide.title}</span>
                <span className="text-caption font-normal text-muted-foreground">{guide.description}</span>
              </span>
            </PanelLink>
          </li>
        ))}
      </ul>
      {foundations && (
        <div className="flex flex-col gap-1 rounded-md bg-wash-faint p-1.5">
          <p className="px-2.5 pt-1.5 pb-1 text-caption text-muted-foreground">{foundations.title}</p>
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
