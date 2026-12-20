import { catalog } from "@/catalog/generated"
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

export function neighbours(slug: string) {
  const flat = navGroups().flatMap((group) => group.items)
  const index = flat.findIndex((item) => item.name === slug)
  return { previous: flat[index - 1], next: flat[index + 1] }
}
