export const TIERS = ["foundation", "base", "ai", "generative", "dashboard", "template", "section"] as const
export type Tier = (typeof TIERS)[number]

export const RELEASES = ["v0.1", "v0.2", "later"] as const
export type Release = (typeof RELEASES)[number]

// Docs badge per release: v0.2 items have shipped since the first cut, later items are planned.
export const RELEASE_BADGE: Record<Release, "New" | "Soon" | null> = { "v0.1": null, "v0.2": "New", later: "Soon" }

export type DemoMeta = {
  id: string
  title: string
  description: string
}

export type PropMeta = {
  name: string
  type: string
  default?: string
  description: string
}

export type CatalogMeta = {
  name: string
  title: string
  description: string
  lead: string
  tier: Tier
  category: string
  release: Release
  files: string[]
  dependencies?: string[]
  registryDependencies?: string[]
  // Added by the generator, like registryDependencies: files in the item's own catalog folder that its demos import.
  shared?: string[]
  inspiration?: string[]
  demos: DemoMeta[]
  props?: PropMeta[]
  // Overrides the tier and category default of isScreen, for a small card filed under Shells.
  screen?: boolean
}

export const TIER_LABELS: Record<Tier, { title: string; blurb: string }> = {
  foundation: { title: "Foundations", blurb: "The tokens everything else is built on." },
  ai: { title: "AI Elements", blurb: "Every state an assistant can be in." },
  generative: { title: "Generative UI", blurb: "Answers an assistant draws in the chat." },
  base: { title: "Base", blurb: "The everyday building blocks." },
  dashboard: { title: "Dashboards", blurb: "Shells, cards, charts and pages for watching agents, models and spend." },
  template: { title: "Templates", blurb: "Finished screens to copy in and make your own." },
  section: { title: "Sections", blurb: "Marketing sections for the site around your AI product." },
}

// Tiers listed here are grouped under these headings, in this order, in the sidebar and the index.
export const TIER_CATEGORIES: Partial<Record<Tier, readonly string[]>> = {
  ai: ["Composer", "Messages", "Thread", "Renderers", "Reasoning", "Tool use", "Agents", "Knowledge", "Voice", "Structured output", "Observability"],
  dashboard: ["Shells", "Metrics", "Charts", "Tables and lists", "Activity", "Agent ops", "Pages"],
  template: ["Chat apps", "Agents", "Embedded assistants", "Threads and setup", "Account and workspace", "Builders", "Site pages"],
  section: ["Header", "Hero", "Features", "Developers", "Proof", "Pricing", "Social proof", "FAQ", "CTA and footer", "Content", "Changelog"],
}

// Full screens: the docs give them the tall frame and the preview route stretches them to the viewport.
export const isScreen = (item: Pick<CatalogMeta, "tier" | "category" | "screen">) =>
  item.screen ??
  (item.tier === "template" || (item.tier === "dashboard" && (item.category === "Pages" || item.category === "Shells")))

export const TIER_ORDER: Tier[] = ["ai", "generative", "base", "template", "dashboard", "section", "foundation"]

// Registry type per item: base primitives are ui, full screens and page sections are blocks.
export const registryType = (item: Pick<CatalogMeta, "tier" | "category" | "screen">) =>
  item.tier === "base" ? "registry:ui" : isScreen(item) || item.tier === "section" ? "registry:block" : "registry:component"
