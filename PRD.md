# Poteto UI: product requirements

## Problem

Teams building AI chat products assemble the same surfaces again and again: a thread, a composer that turns into a stop button, streaming text, reasoning folds, tool calls, citations, attachments. Generic component kits cover buttons and dialogs but not these AI surfaces. AI-specific kits either ship their own primitives with a different look, or are closed source. Either way, the base components and the AI components end up looking like two products.

## Goal

One owned, open component library in which the AI elements are built only from the base layer, so the whole product speaks one design language. Developers install components one at a time with the shadcn CLI and own the source.

## Users

| User | Need |
|---|---|
| Product engineer shipping an AI chat feature | Copy-in components that look finished, with streaming, keyboard and mobile behaviour already handled. |
| Design engineer | A token system (ink, wash ladder, radii, motion) that themes everything at once, light and dark. |
| Coding agent working in a consumer repo | Predictable file layout, typed props and one install command per component. An MCP server and Markdown pages to find and read them. |

## Scope

| Tier | Contents | v0.1 |
|---|---|---|
| Foundations | Color, typography, motion, elevation, iconography pages | Yes |
| Base | The full shadcn base-nova catalog restyled, with at least 4 demos each | Yes |
| AI Elements | Message, streaming, reasoning, composer, thread, attachments, model picker, suggestions, tool calls, agent plan, sources and citations, context meter and more | Yes |
| Generative UI | Cards drawn from tool output: weather, stock, place, table, event, order. v0.2 adds flight, product, chart answer, route, recipe and news brief | Yes |
| Dashboards | Shells, metric cards, charts, tables and lists, activity and agent ops blocks, and full pages for AI platforms | v0.2 |
| Templates | Finished screens: chat apps, agents, embedded assistants, threads and setup; v0.2 adds account and workspace screens, builders and the pages of a product site | Yes |
| Sections | Marketing sections for the site around an AI product: header, hero, features, developers, proof, pricing, social proof, FAQ, CTA and footer, content, changelog | v0.2 |

Out of scope for v0.1: a model runtime or AI SDK adapter, hosted chat backend, a Figma kit, real voice capture (the voice components are interface only).

## Functional requirements

1. Every component installs with `shadcn add @poteto/<name>` and pulls its own registry dependencies.
2. Base components keep the exported API of stock shadcn base-nova, so existing shadcn code compiles against them.
3. AI elements import only from `@/components/ui/*`, never from a primitive library directly.
4. Each component has a docs page with live preview, source, install commands for bun, pnpm, npm and yarn, props and demos. The same page is available as Markdown at its address plus `.md`.
5. All demos run without network access or API keys. The streaming guide calls one route on the docs site itself.
6. One command sets up a new or existing Next.js app and leaves a working chat screen at `/poteto`.
7. A coding agent can search the library, read an item in full and get its install command through a public MCP server that needs no account and stores nothing.
8. `/llms.txt`, `/llms-full.txt`, the sitemap and structured data describe every page to search engines and agents.

## Non-functional requirements

| Area | Requirement |
|---|---|
| Accessibility | Keyboard reachable, visible focus ring, live regions on streaming content, reduced-motion branch on every animation. |
| Responsiveness | Every component and template works at 375px. |
| Theming | Light and dark from the same tokens; no raw hex or Tailwind grey scales in component classes. |
| Copy | No em-dashes, en-dashes, middle-dot separators or colored left-border accents, enforced by `bun run catalog --check`. |
| Performance | Docs pages prerender statically; demos load lazily per page. The landing hero runs at 60 frames a second on a laptop. |

## Success measures

- `bun run check` and `next build` pass with zero errors.
- Every catalog item renders on its docs page with zero console errors.
- A fresh Next.js app that follows the installation guide installs `@poteto/chat-starter` and `@poteto/usage-dashboard`, passes `next build` and matches the docs preview in light and dark.
- An agent that has only the MCP server builds a chat screen with an approval step that compiles.
