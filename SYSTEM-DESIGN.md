# Poteto UI: system design

## High level

```
src/app/globals.css          tokens (ink, wash ladder, radii, shadows, motion)
        |
src/components/ui/*          Base: Base UI primitives restyled, shadcn API kept
        |
src/components/ai/*          AI Elements: composed only from ui/*
src/components/generative/*  Answer cards: composed from ui/* and ai/*
src/components/dashboard/*   Dashboards tier: shells, blocks and pages
src/components/templates/*   Full screens: <slug>.tsx plus <slug>-<part>.tsx helpers and <slug>-data.ts sample data
src/components/sections/*    Marketing sections; marketing-copy.tsx is an unlisted shared helper copied into each item
        |
src/catalog/<name>/          meta.json + demos, one folder per catalog item
        |
scripts/catalog.ts           validate, lint, generate
   |                |
registry.json   src/catalog/generated.ts
   |                |
shadcn build    docs app (src/app/(docs))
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
| Banned patterns never ship | `scripts/catalog.ts` lints component and demo files for em-dashes, middle dots, grey scales, raw hex, stock shadows, `font-bold`, colored left borders and the bare `cn` import. |
| Correct installs | The generator follows `@/` imports to derive `registryDependencies` and bundles unowned helper files into the importing item. A file an item lists itself never resolves to another owner. |
| Fast docs | Static params for every slug, `"use cache"` around filesystem reads and Shiki highlighting, lazy demo loaders. |
| Instant navigation | Next 16 `cacheComponents` and partial prefetching; URL data is read only inside `<Suspense>`. |

## Low level

### Catalog item schema (`src/catalog/types.ts`)

| Field | Type | Notes |
|---|---|---|
| `name` | kebab string | Equals the folder name and the registry name. |
| `title`, `description`, `lead` | string | Shown on index cards and the detail header. |
| `tier` | `foundation` `base` `ai` `generative` `dashboard` `template` `section` | Maps to registry type through `registryType`: base is `registry:ui`, full screens (`isScreen`: templates, dashboard Shells and Pages) and sections are `registry:block`, others `registry:component`. Foundations are docs only. |
| `category` | string | Shown as the detail page eyebrow. Template, dashboard and section items must use one of `TIER_CATEGORIES` for their tier; the sidebar and index group those tiers under the headings, and the catalog check enforces it. |
| `release` | `v0.1` `v0.2` `later` | v0.2 items show a New badge, later items a Soon badge (`RELEASE_BADGE` in `src/catalog/types.ts`). |
| `files` | string[] | Source files the item owns. |
| `dependencies` | string[] | npm packages. |
| `screen` | boolean | Optional; overrides the `isScreen` default, e.g. `false` for a small card filed under Shells. |
| `demos` | `{ id, title, description }[]` | Base needs at least 4, other tiers at least 1. |
| `props` | `{ name, type, default?, description }[]` | Rendered as the props table. |

### Generator (`scripts/catalog.ts`)

| Flag | Behaviour |
|---|---|
| none | Validate, lint, write `registry.json` and `generated.ts`; exit 1 on any problem. |
| `--check` | Validate and lint only. |
| `--partial` | Write only items without problems; used while parallel work is in flight. |

### Docs app

| Route | Rendering |
|---|---|
| `/` | Landing page: live hero chat, pinned anatomy story, tier chapters with live screens, design system and component index. |
| `/docs/introduction`, `/docs/installation`, `/docs/theming` | Getting started guides. |
| `/components` | Static gallery of every tier, grouped by category with a hash-driven chip filter. Thumbnails mount near the viewport; screens and sections render as scaled 1280x800 thumbnails. |
| `/components/ai`, `/components/generative`, `/components/base`, `/templates`, `/dashboards`, `/sections` | One gallery per tier (`tier-index.tsx`), linked from the mega menu and each sidebar Overview row. |
| `/components/[slug]` | Static per item: demo 1 as the hero, Installation, a Usage import generated from each file's `export { }` list, Examples (demos 2..n), API reference. Every demo sits in `section[id="<demo-id>"]` inside a Preview/Code frame. |
| `/preview/[slug]/[demo]` | One demo full screen, opened from its frame. Template demos fill the viewport. |

Command K opens a palette over every guide and catalog item from anywhere in the docs. The shared `SiteHeader` (docs and landing) carries a mega menu per tier with category counts and featured previews; below lg it opens the sidebar tree in a sheet. The sidebar collapses tiers and categories with persisted state, filters with `/`, and leads with a New in v0.2 group.

### Registry endpoints

There is no server API. `bun run registry:build` writes static JSON to `public/r/<name>.json`, which the shadcn CLI fetches through the `@poteto` namespace in a consumer's `components.json`.

### Data

No database. All demo data is local and scripted so the docs work offline.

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

## Deployment

Vercel. The docs and the static registry deploy together; `next build` prerenders every page and `public/r` serves the registry.
