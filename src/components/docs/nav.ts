import { catalog } from "@/catalog/generated"
import { GUIDES, type DocsLink } from "./guides"
import { isScreen, TIER_CATEGORIES, TIER_LABELS, TIER_ORDER, type CatalogMeta, type Release, type Tier } from "@/catalog/types"

export type NavGroup = { tier: Tier; title: string; blurb: string; href: string; grouped: boolean; items: CatalogMeta[] }

// The slim, serialisable item the client navs, search and galleries take.
export type NavItem = {
  name: string
  title: string
  description: string
  release: Release
  category: string
  demo?: string
  screen: boolean
  // Shown as a scaled desktop thumbnail: full screens, and page sections that are laid out edge to edge.
  wide: boolean
  tier: Tier
}
export type SidebarGroup = { tier: Tier; title: string; blurb: string; href: string; grouped: boolean; items: NavItem[] }

// Tiers without an index page of their own open as a section of /components.
const TIER_HREF: Partial<Record<Tier, string>> = {
  ai: "/components/ai",
  generative: "/components/generative",
  base: "/components/base",
  dashboard: "/dashboards",
  template: "/templates",
  section: "/sections",
}
export const tierHref = (tier: Tier) => TIER_HREF[tier] ?? `/components#${tier}`
export const hasIndex = (tier: Tier) => tier in TIER_HREF

export const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

// Categories in display order: the declared order where a tier has one, else alphabetical.
export function categoryOrder(tier: Tier, items: Pick<CatalogMeta, "category">[]) {
  const declared = TIER_CATEGORIES[tier]
  const found = [...new Set(items.map((item) => item.category))]
  return declared ? [...declared.filter((name) => found.includes(name)), ...found.filter((name) => !declared.includes(name)).sort()] : found.sort()
}

// A tier gets category subheads when it declares categories, or when it is long enough to need them.
// ponytail: 12 is a feel number, raise it if short tiers start sprouting one item subheads.
const GROUP_AT = 12

// Put the entry point to a workflow first, then its supporting parts.
const firstInCategory = new Set(["composer", "message", "thread", "tool-call", "chat-starter", "agent-workspace"])

export function navGroups(): NavGroup[] {
  return TIER_ORDER.map((tier) => {
    const items = catalog.filter((item) => item.tier === tier)
    const grouped = Boolean(TIER_CATEGORIES[tier]) || items.length > GROUP_AT
    if (grouped) {
      const order = categoryOrder(tier, items)
      items.sort((a, b) =>
        order.indexOf(a.category) - order.indexOf(b.category) ||
        Number(firstInCategory.has(b.name)) - Number(firstInCategory.has(a.name))
      )
    }
    return { tier, ...TIER_LABELS[tier], href: tierHref(tier), grouped, items }
  }).filter((group) => group.items.length > 0)
}

export const slimItem = (item: CatalogMeta): NavItem => ({
  name: item.name,
  title: item.title,
  description: item.description,
  release: item.release,
  category: item.category,
  demo: item.demos[0] && `${item.name}/${item.demos[0].id}`,
  screen: isScreen(item),
  wide: isScreen(item) || item.tier === "section",
  tier: item.tier,
})

export function sidebarGroups(): SidebarGroup[] {
  return navGroups().map(({ items, ...group }) => ({ ...group, items: items.map(slimItem) }))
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

// What people come for in each tier. The menu and an empty search show these and nothing else, so both
// stay the same length however large the catalog grows. Names are picked by word, screens by look.
const FEATURED: Partial<Record<Tier, string[]>> = {
  ai: ["composer", "message", "thread", "tool-call", "agent-thinking", "code-block", "model-picker", "voice-orb"],
  generative: ["chart-answer", "table-answer", "stock-card", "weather-card", "product-card", "flight-card", "place-card", "recipe-card"],
  base: ["button", "input", "select", "dialog", "command", "tabs", "table", "chart"],
  template: ["chat-starter", "coding-agent", "research-chat", "image-studio"],
  dashboard: ["mission-control", "model-analytics", "usage-dashboard", "evals-dashboard"],
  section: ["hero-section", "feature-showcase", "pricing-section", "changelog-section"],
}

export function featured<T extends { name: string }>(tier: string, items: T[]) {
  return (FEATURED[tier as Tier] ?? []).map((name) => {
    const item = items.find((entry) => entry.name === name)
    // Every page draws the menu, so a renamed item stops the build instead of dropping out of sight.
    if (!item) throw new Error(`nav.ts features ${name}, which is not in the ${tier} tier`)
    return item
  })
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

// The catalog items either side of one, in sidebar order, for the Related cards.
export function catalogNeighbours(name: string) {
  const flat = navGroups().flatMap((group) => group.items)
  const index = flat.findIndex((item) => item.name === name)
  return { previous: flat[index - 1], next: flat[index + 1] }
}
