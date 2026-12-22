# Poteto UI

shadcn components for AI chat interfaces. Browse them at [poteto-ui.vercel.app](https://poteto-ui.vercel.app). They come in six installable tiers:

1. **Base** has the same exports as shadcn, from buttons to charts. It is built on Base UI and restyled to one design language.
2. **AI Elements** cover the conversation: threads, composers, streaming text, reasoning, tool calls, approvals, citations and voice input. They are composed only from Base.
3. **Generative UI** holds the cards an assistant draws in the chat, such as weather, stocks, orders and routes. Every card shares one frame.
4. **Dashboards** hold shells, metric cards, charts, tables, activity and agent ops blocks, and ten full pages for watching agents, models and spend.
5. **Templates** are 26 finished screens, from a chat starter to a coding agent, sign in and billing. Each one runs from a local script with no API key.
6. **Sections** are marketing sections for the site around an AI product: hero, features, pricing, testimonials, FAQ and footer.

A seventh group, Foundations, documents the tokens they share. The design language is specified in [DESIGN.md](DESIGN.md). Rules for coding agents are in [AGENTS.md](AGENTS.md).

## Install a component

Run these in the root of a Next.js app with Tailwind CSS 4. The [installation guide](https://poteto-ui.vercel.app/docs/installation) has the same commands for pnpm, npm and yarn, and shows how to keep a theme you already have.

```bash
bunx --bun shadcn@latest init -b base -p nova
bunx --bun shadcn@latest registry add "@poteto=https://poteto-ui.vercel.app/r/{name}.json"
bunx --bun shadcn@latest add @poteto/poteto @poteto/chat-starter
```

`@poteto/poteto` is the theme. Name it in the first install, because the CLI replaces the colors, radii and fonts from init only when you ask for the theme by name. The CLI asks before it replaces the theme and `lib/utils.ts`. In a new app, answer `y` both times.

Load the three fonts in `app/layout.tsx`. The theme reads them from these variables.

```tsx
import { Geist_Mono, Inter, Plus_Jakarta_Sans } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-jakarta" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable} ${mono.variable} antialiased`}>
      <body>{children}</body>
    </html>
  )
}
```

Then render the component.

```tsx
import { ChatStarter } from "@/components/templates/chat-starter"

export default function Page() {
  return (
    <div className="h-svh">
      <ChatStarter />
    </div>
  )
}
```

## Provider icons

Provider icons need only React, not the theme. Once the registry is set up, install them with `add @poteto/icons`.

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

The site needs its own address for `metadataBase`, the OG images, robots.txt, the sitemap and the registry command in the installation guide. On Vercel it reads `VERCEL_PROJECT_PRODUCTION_URL`. On another host, set `NEXT_PUBLIC_SITE_URL` before you build (see `.env.example`).

## Add a component

1. Write the source in the folder of its tier. [AGENTS.md](AGENTS.md) lists the folders and the rules for each.
2. Add `src/catalog/<name>/meta.json` and demos in `src/catalog/<name>/demos/<name>-<n>.tsx`. Copy `src/catalog/button` as the template.
3. Run `bun run catalog`. The docs index, the detail page and the registry entry appear without any other change.

## Credits

The visual language is distilled from [bencho.dev](https://bencho.dev) (MIT) and the component tiers and docs structure from [BoardUI](https://www.boardui.com) (MIT free tier). Their source is kept in `reference/` with its licenses. The AI element inventory takes ideas from [assistant-ui](https://www.assistant-ui.com/elements) and the base demo pattern from [Watermelon UI](https://ui.watermelon.sh), and the dashboard inventory from [affectUI](https://www.affectui.com/components); no code from any of them is used.
