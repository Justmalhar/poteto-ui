export const TIERS = ["foundation", "base", "ai", "generative", "template"] as const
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
  inspiration?: string[]
  demos: DemoMeta[]
  props?: PropMeta[]
}

export const TIER_LABELS: Record<Tier, { title: string; blurb: string }> = {
  foundation: { title: "Foundations", blurb: "The tokens everything else is built on." },
  ai: { title: "AI Elements", blurb: "Every state an assistant can be in." },
  generative: { title: "Generative UI", blurb: "Answers an assistant draws in the chat." },
  base: { title: "Base", blurb: "The everyday building blocks." },
  template: { title: "Templates", blurb: "Finished screens to copy in and make your own." },
}

// Templates are grouped under these headings, in this order, in the sidebar and the index.
export const TEMPLATE_CATEGORIES = ["Chat apps", "Agents", "Embedded assistants", "Threads and setup", "Dashboards"] as const

export const TIER_ORDER: Tier[] = ["foundation", "ai", "generative", "base", "template"]
