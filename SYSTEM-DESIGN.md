# Poteto UI: system design

## High level

```
src/app/globals.css          tokens (ink, wash ladder, radii, shadows, motion)
        |
src/components/ui/*          Base: Base UI components restyled, shadcn exports kept
        |
src/components/ai/*          AI Elements: composed only from ui/*
src/components/generative/*  Answer cards: composed from ui/* and ai/*
src/components/dashboard/*   Dashboards tier: shells, blocks and pages
src/components/templates/*   Full screens: <slug>.tsx plus <slug>-<part>.tsx helpers and <slug>-data.ts sample data
src/components/sections/*    Marketing sections; marketing-copy.tsx is an unlisted shared helper copied into each item
        |
src/catalog/<name>/          meta.json, demos and the sample files they share, one folder per catalog item
        |
scripts/catalog.ts           validate, lint, generate
   |                |
registry.json   src/catalog/generated.ts (data), src/catalog/demo-loaders.ts (lazy demo imports)
   |                |
shadcn build    docs app (src/app/(docs)), Markdown pages (src/app/md), MCP server (src/app/mcp)
   |
public/r/<name>.json  served to the shadcn CLI
```

The catalog folder is the single source of truth. The docs index, every detail page and every registry entry derive from it, so adding a component never touches the docs app.

## Functional requirements

See [PRD.md](PRD.md). In short: per-component install through the shadcn registry, a docs page per item, and a strict layering rule (AI elements depend only on Base).

## Non-functional requirements

| Requirement | Mechanism |
|---|---|
| One design language | Tokens in `globals.css`, a configured `cn` in `src/lib/utils.ts` that knows the custom type scale, shadows and radii. |
| Banned patterns never ship | `scripts/catalog.ts` lints component and demo files. The rules are `BANNED_TEXT` and `BANNED_CODE` at the top of the script, plus checks for viewport breakpoints, `<main>` and popup fills. |
| Correct installs | The generator follows `@/` imports to derive `registryDependencies` and bundles unowned helper files into the importing item. A file an item lists itself never resolves to another owner. |
| Fast docs | Static params for every slug, `"use cache"` around filesystem reads and Shiki highlighting, and one lazy import per demo. Only `src/components/docs/demo.tsx` imports `demo-loaders.ts`, because a server module that imports it ships every demo with every page. |
| Fast navigation | `cacheComponents` and `partialPrefetching` give all component pages one prerendered shell. `prefetch-on-intent.tsx` loads the full page once the pointer or focus settles on a link. If the click comes first, `component-fallback.tsx` shows the page title from the navigation data. URL data is read only inside `<Suspense>`. |
| Fast landing page | The hero preloads the art of the reader's color scheme at high priority and draws depth with one small WebGL shader, with no 3D library. Live demos below it mount near the viewport (`live-mount.tsx`), and off-screen motion stops. |
| Safe for agents | The MCP server is read only, keeps no state and answers from the catalog. Tool output holds only text from this repository. |

## Low level

### Catalog item schema (`src/catalog/types.ts`)

| Field | Type | Notes |
|---|---|---|
| `name` | kebab string | Equals the folder name and the registry name. |
| `title`, `description`, `lead` | string | Shown on index cards and the detail header. |
| `tier` | `foundation` `base` `ai` `generative` `dashboard` `template` `section` | Maps to registry type through `registryType`: base is `registry:ui`, full screens (`isScreen`: templates, dashboard Shells and Pages) and sections are `registry:block`, others `registry:component`. Foundations are docs only. |
| `category` | string | Shown as the detail page eyebrow. Template, dashboard and section items must use one of `TIER_CATEGORIES` for their tier; the sidebar and index group those tiers under the headings, and the catalog check enforces it. |
| `release` | `v0.1` `v0.2` `later` | Gallery cards show a Soon badge on later items. The mega menu features v0.2 items first. |
| `files` | string[] | Source files the item owns. |
| `dependencies` | string[] | npm packages. |
| `shared` | string[] | Written by the generator: files in the item's catalog folder that its demos import. The docs show them once below the examples. |
| `screen` | boolean | Optional; overrides the `isScreen` default, e.g. `false` for a small card filed under Shells. |
| `demos` | `{ id, title, description }[]` | Base needs at least 4, other tiers at least 1. |
| `props` | `{ name, type, default?, description }[]` | Rendered as the API reference table. A required prop starts its description with "Required.". |

### Generator (`scripts/catalog.ts`)

| Flag | Behaviour |
|---|---|
| none | Validate, lint, then write `registry.json`, `generated.ts` and `demo-loaders.ts`. Exit 1 on any problem. |
| `--check` | Validate and lint only. |
| `--partial` | Write only items without problems; used while parallel work is in flight. |

### Docs app

| Route | Rendering |
|---|---|
| `/` | Landing page: the coastal hero with the setup command, a wall of live answer cards, run control, whole screens, the theme lab, the library index and the setup steps. |
| `/docs/introduction`, `/docs/installation`, `/docs/mcp`, `/docs/streaming`, `/docs/theming` | Getting started guides. |
| `/components` | Static gallery of every tier, grouped by category with a hash-driven chip filter. Thumbnails mount near the viewport; screens and sections render as scaled 1280x800 thumbnails. |
| `/components/ai`, `/components/generative`, `/components/base`, `/templates`, `/dashboards`, `/sections` | One gallery per tier (`tier-index.tsx`), linked from the mega menu and each sidebar Overview row. |
| `/components/[slug]` | Static per item: demo 1 as the hero, Installation, a Usage import generated from the component's `export { }` list, Examples (demos 2..n), API reference, and Accessibility and Motion facts read from the source by `source-facts.ts`. Every demo sits in `section[id="<demo-id>"]` inside a Preview/Code frame. |
| `/preview/[slug]/[demo]` | One demo full screen, opened from its frame. Template demos fill the viewport. |
| `<any docs page>.md` | The page as Markdown (`src/app/md`). A request for a page with `Accept: text/markdown` gets the same. |
| `/llms.txt`, `/llms-full.txt`, `/skill.md` | An index of every page, the whole library in one file, and the agent skill. |
| `/mcp` | The MCP server over streamable HTTP: `search_components`, `get_component`, `list_components`, `get_setup`, `get_design_rules`. |
| `/og/*`, `/sitemap.xml`, `/robots.txt` | Share images, the sitemap and crawler rules. |
| `/api/example-chat` | The route behind the streaming guide. It streams two fixed replies and calls no model. |

Command K, Control K or `/` opens search over every guide and catalog item, on the docs and the landing page. `search-match.ts` ranks the results and holds the everyday words, such as "login" for Sign In, that a title does not use.

The docs and the landing page share one top bar (`site-header.tsx`) with a mega menu. Below `lg` a menu button opens the sidebar in a sheet instead. The sidebar shows one tier at a time, with a switcher at the top.

### Registry endpoints

The registry is static. `bun run registry:build` writes `public/r/<name>.json`, which the shadcn CLI fetches through the `@poteto` name in a consumer's `components.json`. `scripts/theme.ts` turns `globals.css` into the `poteto` theme item. It throws on a utility that nests more than one level, because the CLI writes invalid CSS for those.

### Data

There is no database. All demo data is local and scripted.

## Package dependencies

| Package | Role |
|---|---|
| `next` 16, `react` 19 | Docs app. |
| `@base-ui/react` | Accessible primitives under Base. |
| `tailwindcss` 4, `tw-animate-css` | Styling and enter/exit utilities. |
| `cn`, `class-variance-authority` | Class merging and variants. |
| `motion` | Springs and layout animation. |
| `shiki` | Code highlighting in docs and the code block element. |
| `recharts`, `cmdk`, `embla-carousel-react`, `react-day-picker`, `input-otp`, `react-resizable-panels` | Engines behind chart, command, carousel, calendar, OTP and resizable. |
| `next-themes` | Light and dark switching in the docs. |
| `lucide-react` | Icons. |
| `@modelcontextprotocol/server`, `zod` | The MCP server and the schemas of its tools. |
| `@shadcn/react` | Scroll behavior of the message scroller. |
| `date-fns` | Dates in the event card. |
| `shadcn` | Builds the registry. |
| `@lobehub/icons-static-svg` (development) | Source artwork for the provider icons. |

## Deployment

Vercel. The docs and the static registry deploy together; `next build` prerenders every page and `public/r` serves the registry.
