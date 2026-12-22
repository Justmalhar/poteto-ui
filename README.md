# Poteto UI

Tastefully made shadcn-style components for AI chat interfaces, in six installable tiers:

1. **Base**: an owned component library equivalent to shadcn (buttons, inputs, menus, overlays, data), built on Base UI and restyled to one design language.
2. **AI Elements**: threads, composers, streaming text, reasoning, tool calls, approvals, citations, voice input, usage limits and more, composed only from Base.
3. **Generative UI**: 13 answer cards an assistant draws in the chat (weather, stocks, places, tables, events, orders, flights, products, chart answers, routes, recipes, news briefs), sharing one frame.
4. **Dashboards**: shells, metric cards, charts, tables, activity and agent ops blocks for watching agents, models and spend, plus full pages (Usage, Agent Runs, Evals, Knowledge Base, Mission Control, Model Analytics, Conversations Explorer, Logs Explorer, Feedback Analytics, Guardrails). Every block is data-driven through props and lays out by its own width.
5. **Templates**: 26 finished screens (the blocks of the shadcn world) in six groups. Chat apps: Chat Starter, Sidebar Chat, Canvas Chat, Research Chat, Generative Chat, Image Studio, Voice Assistant. Agents: Agent Workspace, Multi-agent Chat, Coding Agent, Agent Builder. Embedded assistants: Assistant Modal, Copilot Sidebar, Ask AI Palette. Threads and setup: Thread List, Shared Conversation, Chat Settings, Onboarding. Account and workspace: Sign In, Plans and Billing, Team Members, Projects, Prompt Library, Notifications Center. Builders: Model Playground, Prompt Versions. Each runs from a local script with no API key.
6. **Sections**: 12 marketing sections for the site around an AI product: hero, feature grid and showcase, logo cloud, pricing and plan table, testimonials, stats, FAQ, changelog, CTA and site footer. Full width, laid out by container width, content through props.

Five Foundations pages document the tokens they share.

The design language is specified in [DESIGN.md](DESIGN.md). Rules for coding agents are in [AGENTS.md](AGENTS.md).

## Install a component

Initialize shadcn with the Base UI preset using one of these commands.

```bash
bunx --bun shadcn@latest init -b base -p nova
pnpm dlx shadcn@latest init -b base -p nova
npx shadcn@latest init -b base -p nova
yarn dlx shadcn@latest init -b base -p nova
```

Add the registry to your `components.json`:

```json
{
  "registries": {
    "@poteto": "https://poteto-ui.vercel.app/r/{name}.json"
  }
}
```

Then install an item with your package manager. Name `@poteto/poteto`, the theme, in this first command, because the CLI replaces the colors, radii and fonts from init only when you ask for the theme by name.

```bash
bunx --bun shadcn@latest add @poteto/poteto @poteto/chat-starter
pnpm dlx shadcn@latest add @poteto/poteto @poteto/chat-starter
npx shadcn@latest add @poteto/poteto @poteto/chat-starter
yarn dlx shadcn@latest add @poteto/poteto @poteto/chat-starter
```

Provider icons work on their own. Other components depend on `@poteto/utils`, which depends on `@poteto/poteto`, the theme. The first install merges the Poteto tokens, utilities and keyframes into your `globals.css`. If the CLI prompts to replace your existing helper, merge [the Poteto configuration](src/lib/utils.ts) into your helper file and keep other exports. Your existing theme values may take precedence. Load the fonts and expose their variables.

```tsx
import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-jakarta" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })
```

Then point `--font-sans`, `--font-display` and `--font-mono` in your `@theme inline` block at `var(--font-inter)`, `var(--font-jakarta)` and `var(--font-geist-mono)`.

For a manual install, copy `src/lib/utils.ts` for the configured `cn` helper and merge the Poteto foundation item into `globals.css` before copying a component. The foundation supplies the wash ladder, type scale, radii and motion utilities that component source expects.

## Provider icons

Use the install command above with `@poteto/icons`. The two files only need React.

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
bun run catalog        # regenerate registry.json and src/catalog/generated.ts
bun run check          # validate the catalog, lint banned patterns, type check
bun run registry:build # write public/r/*.json for the shadcn CLI
```

Set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) to the production origin before deploying. It feeds `metadataBase`, the OG images, robots.txt and the sitemap. Unset, it falls back to `VERCEL_PROJECT_PRODUCTION_URL` on Vercel, then localhost.

## Add a component

1. Write the source in `src/components/ui/<name>.tsx` (Base) or `src/components/ai/<name>.tsx` (AI Elements).
2. Add `src/catalog/<name>/meta.json` and demos in `src/catalog/<name>/demos/<name>-<n>.tsx`. Copy `src/catalog/button` as the template.
3. Run `bun run catalog`. The docs index, the detail page and the registry entry appear automatically.

## Credits

The visual language is distilled from [bencho.dev](https://bencho.dev) (MIT) and the component tiers and docs structure from [BoardUI](https://www.boardui.com) (MIT free tier). Their source is kept in `reference/` with its licenses. The AI element inventory takes ideas from [assistant-ui](https://www.assistant-ui.com/elements) and the base demo pattern from [Watermelon UI](https://ui.watermelon.sh), and the dashboard inventory from [affectUI](https://www.affectui.com/components); no code from any of them is used.
