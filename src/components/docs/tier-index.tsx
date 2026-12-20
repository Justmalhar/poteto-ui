import type { Metadata } from "next"
import Link from "next/link"
import { ChevronRightIcon } from "lucide-react"
import { TIER_LABELS, type Tier } from "@/catalog/types"
import { byCategory, categoryOrder, navGroups, slimItem, slug, tierHref, type NavGroup } from "./nav"
import { TierGallery, type GallerySection } from "./tier-gallery"

export function tierMetadata(tier: Tier): Metadata {
  const { title, blurb } = TIER_LABELS[tier]
  return { title, description: blurb, alternates: { canonical: tierHref(tier) } }
}

// Tiers that live under Components carry it as a breadcrumb; the others are top level.
const UNDER_COMPONENTS: Tier[] = ["ai", "generative", "base"]

export function IndexHeader({ eyebrow, title, children }: { eyebrow?: { title: string; href: string }; title: string; children: React.ReactNode }) {
  return (
    <header className="flex max-w-2xl flex-col gap-3">
      {eyebrow && (
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-ui text-muted-foreground">
          <Link href={eyebrow.href} className="focus-ring rounded-xs transition-colors duration-[160ms] hover:text-foreground">
            {eyebrow.title}
          </Link>
          <ChevronRightIcon aria-hidden className="size-3.5" />
        </nav>
      )}
      <h1 className="font-display text-[32px] leading-10 font-semibold tracking-[-0.016em]">{title}</h1>
      <div className="text-prose text-muted-foreground">{children}</div>
    </header>
  )
}

function summary(group: NavGroup) {
  const categories = new Set(group.items.map((item) => item.category)).size
  const fresh = group.items.filter((item) => item.release === "v0.2").length
  return `${group.items.length} ${group.items.length === 1 ? "item" : "items"} in ${categories} ${categories === 1 ? "category" : "categories"}${fresh ? `, ${fresh} new in v0.2` : ""}.`
}

export function TierIndex({ tier }: { tier: Tier }) {
  const group = navGroups().find((entry) => entry.tier === tier)
  const { title, blurb } = TIER_LABELS[tier]
  const eyebrow = UNDER_COMPONENTS.includes(tier) ? { title: "Components", href: "/components" } : undefined
  const items = group?.items ?? []
  const sections: GallerySection[] = categoryOrder(tier, items).map((category) => ({
    id: slug(category),
    title: category,
    runs: [{ items: items.filter((item) => item.category === category).map(slimItem) }],
  }))

  return (
    <div className="flex flex-col gap-8 pt-8">
      <IndexHeader eyebrow={eyebrow} title={title}>
        {blurb} {group ? summary(group) : null}
      </IndexHeader>
      {sections.length ? (
        <TierGallery sections={sections} label={`${title} categories`} />
      ) : (
        <div className="flex min-h-[320px] flex-col items-center justify-center gap-2 rounded-xl bg-stage p-8 text-center">
          <p className="text-title font-medium">Nothing here yet</p>
          <p className="max-w-sm text-ui font-normal text-muted-foreground">
            {title} are on their way. Browse the components while they are built.
          </p>
          <Link
            href="/components"
            className="press focus-ring mt-2 flex h-9 items-center rounded-full bg-card px-4 text-label font-medium shadow-ring transition-colors duration-[160ms] hover:bg-wash-faint"
          >
            All components
          </Link>
        </div>
      )}
    </div>
  )
}

// The all tiers index: one section per tier, its categories as subheads, and a way into each tier's own page.
export function allTierSections(): GallerySection[] {
  return navGroups().map((group) => ({
    id: group.tier,
    title: group.title,
    blurb: group.blurb,
    href: group.href.includes("#") ? undefined : group.href,
    runs: group.grouped
      ? byCategory(group.items).map((run) => ({ category: run.category, items: run.items.map(slimItem) }))
      : [{ items: group.items.map(slimItem) }],
  }))
}
