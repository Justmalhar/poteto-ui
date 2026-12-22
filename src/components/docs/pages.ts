import type { Metadata } from "next"
import { catalog } from "@/catalog/generated"
import { TIER_LABELS, type CatalogMeta, type Tier } from "@/catalog/types"
import { SITE_NAME, SITE_URL } from "@/app/_brand/site"
import { GUIDES } from "./guides"
import { hasIndex, navGroups, tierHref } from "./nav"

// Every docs page in one table. The sitemap, llms.txt, the Markdown versions, metadata, social images and
// structured data all read it, so a page cannot be in one and missing from another.
export type SitePage = {
  path: string
  title: string
  // The line under a link, and under the title of a social image.
  description: string
  // The title and description search engines show.
  headline: string
  summary: string
  // The pages above this one, nearest last.
  parents: { title: string; path: string }[]
} & ({ kind: "guide" } | { kind: "index"; tier?: Tier } | { kind: "item"; item: CatalogMeta })

const HEADLINE: Record<Tier, string> = {
  foundation: "design tokens",
  base: "React component for shadcn",
  ai: "AI chat component for React",
  generative: "generative UI card for React",
  dashboard: "AI dashboard block for React",
  template: "AI app template for React",
  section: "landing page section for React",
}

const INDEX: Partial<Record<Tier, { headline: string; summary: string }>> = {
  ai: {
    headline: "AI chat components for React",
    summary: "React components for AI chat interfaces: composers, messages, streaming text, reasoning, tool calls, agents and voice. Install any of them with the shadcn CLI.",
  },
  generative: {
    headline: "Generative UI components for React",
    summary: "Cards an assistant can draw in a chat, such as weather, stocks, places, flights, orders and charts. React source you install with the shadcn CLI.",
  },
  base: {
    headline: "Base components for shadcn projects",
    summary: "Buttons, menus, dialogs, forms and charts with the same exports as shadcn, built on Base UI and styled by one set of tokens in light and dark.",
  },
  dashboard: {
    headline: "AI dashboard blocks and pages for React",
    summary: "Shells, metric cards, charts, tables and full pages for watching agents, models and spend. Copy the React source in with the shadcn CLI.",
  },
  template: {
    headline: "AI chat and agent templates for React",
    summary: "Finished screens for AI products: chat apps, agents, embedded assistants, sign in and billing. Each one runs from a local script with no API key.",
  },
  section: {
    headline: "Landing page sections for AI products",
    summary: "Hero, features, pricing, testimonials, FAQ, call to action and changelog sections for the site around an AI product. React source, installed with shadcn.",
  },
}

const COMPONENTS = { title: "Components", path: "/components" }
const UNDER_COMPONENTS: Tier[] = ["ai", "generative", "base", "foundation"]

// As many whole sentences of the lead as a search result shows.
function summarize(item: CatalogMeta) {
  let summary = ""
  for (const sentence of item.lead.split(/(?<=\.)\s+/)) {
    if (`${summary} ${sentence}`.length > 165) break
    summary = `${summary} ${sentence}`.trim()
  }
  return summary.length >= 70 ? summary : `${item.description}. ${summary}`.trim()
}

export const PAGES: SitePage[] = [
  ...GUIDES.map((guide): SitePage => ({ ...guide, kind: "guide", path: guide.href, parents: [] })),
  {
    kind: "index",
    ...COMPONENTS,
    description: "Every component, template, dashboard and section",
    headline: "React components for AI chat interfaces",
    summary: "Browse every Poteto UI component with a live example and its source: AI chat elements, generative cards, base controls, templates, dashboards and page sections.",
    parents: [],
  },
  ...navGroups().filter((group) => hasIndex(group.tier)).map(
    ({ tier, title, blurb, href }): SitePage => ({
      kind: "index",
      tier,
      title,
      path: href,
      description: blurb,
      ...(INDEX[tier] ?? { headline: title, summary: blurb }),
      parents: UNDER_COMPONENTS.includes(tier) ? [COMPONENTS] : [],
    })
  ),
  ...navGroups().flatMap((group) =>
    group.items.map((item): SitePage => ({
      kind: "item",
      item,
      title: item.title,
      path: `/components/${item.name}`,
      description: item.description,
      headline: `${item.title}, ${HEADLINE[item.tier]}`,
      summary: summarize(item),
      parents: [
        ...(UNDER_COMPONENTS.includes(item.tier) ? [COMPONENTS] : []),
        ...(hasIndex(item.tier) ? [{ title: TIER_LABELS[item.tier].title, path: tierHref(item.tier) }] : []),
      ],
    }))
  ),
]

const BY_PATH = new Map(PAGES.map((page) => [page.path, page]))
export const findPage = (path: string) => BY_PATH.get(path)

export const markdownPath = (path: string) => `${path}.md`
export const socialImagePath = (path: string) => `/og${path}`

export function pageMetadata(path: string): Metadata {
  const page = findPage(path)
  if (!page) throw new Error(`${path} is not in PAGES (src/components/docs/pages.ts)`)
  const { headline: title, summary: description } = page
  return {
    title,
    description,
    alternates: { canonical: path, types: { "text/markdown": markdownPath(path) } },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: `${SITE_URL}${path}`,
      title,
      description,
      images: [{ url: socialImagePath(path), width: 1200, height: 630, alt: `${page.title}: ${page.description}` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [socialImagePath(path)] },
  }
}
