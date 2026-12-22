# Poteto UI

shadcn components for AI chat interfaces. Browse them at [poteto-ui.vercel.app](https://poteto-ui.vercel.app). They come in six installable tiers:

1. **Base** has the same exports as shadcn, from buttons to charts. It is built on Base UI and restyled to one design language.
2. **AI Elements** cover the conversation: threads, composers, streaming text, reasoning, tool calls, approvals, citations and voice input. They are composed only from Base.
3. **Generative UI** holds the cards an assistant draws in the chat, such as weather, stocks, orders and routes. Every card shares one frame.
4. **Dashboards** hold shells, metric cards, charts, tables, activity and agent ops blocks, and full pages for watching agents, models and spend.
5. **Templates** are finished screens, from a chat starter to a coding agent, sign in and billing. Each one runs from a local script with no API key.
6. **Sections** are marketing sections for the site around an AI product: header, hero, features, quickstart, benchmarks, pricing, testimonials, FAQ, blog and footer.

A seventh group, Foundations, documents the tokens they share. The design language is specified in [DESIGN.md](DESIGN.md). Rules for coding agents are in [AGENTS.md](AGENTS.md).

## Install

Run this in the root of a Next.js app with Tailwind CSS 4, or in an empty folder.

```bash
bunx --bun shadcn@latest init https://poteto-ui.vercel.app/r/start.json
```

Then start your dev server and open `/poteto` to see a working chat screen. The command writes the theme, the three fonts, the `cn` helper and the `@poteto` registry entry, so later installs need only a name.

```bash
bunx --bun shadcn@latest add @poteto/usage-dashboard
```

The setup command replaces the colors in your global stylesheet and any file that shares a name with one of its own, such as `lib/utils.ts`. Commit your changes before you run it. If your app already uses shadcn and you want to keep its theme, add components by address instead.

```bash
bunx --bun shadcn@latest add https://poteto-ui.vercel.app/r/chat-starter.json
```

The [installation guide](https://poteto-ui.vercel.app/docs/installation) has the same commands for pnpm, npm and yarn, the manual steps and the setup for coding agents.

## Use it with a coding agent

The site runs an MCP server at `https://poteto-ui.vercel.app/mcp`. An agent connected to it can search the library, read a component in full and get its install command.

```bash
claude mcp add --transport http --scope user poteto-ui https://poteto-ui.vercel.app/mcp
codex mcp add poteto-ui --url https://poteto-ui.vercel.app/mcp
```

Every page also has a plain Markdown version: add `.md` to its address. [llms.txt](https://poteto-ui.vercel.app/llms.txt) lists them all and [llms-full.txt](https://poteto-ui.vercel.app/llms-full.txt) holds the whole library in one file.

## Provider icons

Provider icons need only React, not the theme. In any shadcn project, install them on their own with `add https://poteto-ui.vercel.app/r/icons.json`.

```tsx
import { ProviderIcon } from "@/components/ai/icons"

export function ModelLabel() {
  return (
    <span className="inline-flex items-center gap-2">
      <ProviderIcon provider="claude" size={16} />
      Claude
    </span>
  )
}
```

Pass `variant="mono"` to inherit the text color. Supply an `aria-label` when the icon stands alone. The module also exports `providers`, `providerNames` and the `Provider` type.

The SVG artwork comes from [LobeHub Icons](https://github.com/lobehub/lobe-icons) under the MIT license. Run `bun scripts/provider-icons.ts` to regenerate the local SVG components from the pinned development dependency. The generated file includes the license.

## Develop

```bash
bun install
bun run dev            # docs at http://localhost:3000
bun run catalog        # regenerate registry.json, src/catalog/generated.ts and src/catalog/demo-loaders.ts
bun run check          # validate the catalog, lint banned patterns, type check
bun run registry:build # write public/r/*.json for the shadcn CLI
```

Two checks run against a site you have started. `node src/lib/mcp/check.mjs <address>` calls every tool of the MCP server. `node scripts/nav-check.mjs <address>` drives the top bar by mouse, keyboard and touch; it needs `playwright-core` and a browser, and its first lines say how to point at them.

The site needs its own address for `metadataBase`, the OG images, robots.txt, the sitemap, the registry and the commands in the installation guide. On Vercel it reads `VERCEL_PROJECT_PRODUCTION_URL`. On another host, set `NEXT_PUBLIC_SITE_URL` before you build (see `.env.example`).

## Add a component

1. Write the source in the folder of its tier. [AGENTS.md](AGENTS.md) lists the folders and the rules for each.
2. Add `src/catalog/<name>/meta.json` and demos in `src/catalog/<name>/demos/<name>-<n>.tsx`. Copy `src/catalog/button` as the template.
3. Sample data that several demos share goes in the same catalog folder, imported as `@/catalog/<name>/<file>`. The docs show it below the examples.
4. Run `bun run catalog`. The docs index, the detail page and the registry entry appear without any other change.

## Credits

The visual language is distilled from [bencho.dev](https://bencho.dev) (MIT) and the component tiers and docs structure from [BoardUI](https://www.boardui.com) (MIT free tier). Their source is kept in `reference/` with its licenses. The AI element inventory takes ideas from [assistant-ui](https://www.assistant-ui.com/elements) and the base demo pattern from [Watermelon UI](https://ui.watermelon.sh), and the dashboard inventory from [affectUI](https://www.affectui.com/components); no code from any of them is used.
