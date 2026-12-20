import { catalog } from "@/catalog/generated"
import { GUIDES, type DocsLink } from "./guides"
import { TIER_LABELS, TIER_ORDER, type CatalogMeta, type Tier } from "@/catalog/types"

export type NavGroup = { tier: Tier; title: string; blurb: string; items: CatalogMeta[] }

export function navGroups(): NavGroup[] {
  return TIER_ORDER.map((tier) => ({
    tier,
    ...TIER_LABELS[tier],
    items: catalog.filter((item) => item.tier === tier),
  })).filter((group) => group.items.length > 0)
}

export function findItem(slug: string) {
  return catalog.find((item) => item.name === slug)
}

// Reading order of the whole site: guides first, then every catalog item in sidebar order.
export function neighbours(href: string) {
  const flat: DocsLink[] = [
    ...GUIDES,
    ...navGroups().flatMap((group) =>
      group.items.map((item) => ({ href: `/components/${item.name}`, title: item.title, description: item.description }))
    ),
  ]
  const index = flat.findIndex((entry) => entry.href === href)
  return { previous: flat[index - 1], next: flat[index + 1] }
}
