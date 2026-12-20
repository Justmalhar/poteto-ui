import { catalog } from "@/catalog/generated"
import { GUIDES, type DocsLink } from "./guides"
import { TEMPLATE_CATEGORIES, TIER_LABELS, TIER_ORDER, type CatalogMeta, type Tier } from "@/catalog/types"

export type NavGroup = { tier: Tier; title: string; blurb: string; items: CatalogMeta[] }

const categoryRank = (item: CatalogMeta) => (TEMPLATE_CATEGORIES as readonly string[]).indexOf(item.category)

export function navGroups(): NavGroup[] {
  return TIER_ORDER.map((tier) => {
    const items = catalog.filter((item) => item.tier === tier)
    if (tier === "template") items.sort((a, b) => categoryRank(a) - categoryRank(b))
    return { tier, ...TIER_LABELS[tier], items }
  }).filter((group) => group.items.length > 0)
}

// Consecutive runs of one category, for groups whose items are sorted by category.
export function byCategory<T extends { category: string }>(items: T[]) {
  const runs: { category: string; items: T[] }[] = []
  for (const item of items) {
    const last = runs.at(-1)
    if (last?.category === item.category) last.items.push(item)
    else runs.push({ category: item.category, items: [item] })
  }
  return runs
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
