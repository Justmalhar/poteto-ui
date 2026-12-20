type PricingPreview = {
  plan: string
  badge?: string
  blurb: string
  price: string
  period: string
  features: string[]
  cta: string
}

type VariantKey = "base" | "short" | "alt"

type Variant = {
  key: VariantKey
  /** The assistant's line in the thread once this version is written. */
  reply: string
  content: string
  preview?: PricingPreview
}

type ArtifactScript = {
  id: string
  title: string
  filename: string
  kind: "doc" | "react"
  language: string
  keywords: RegExp
  variants: Record<VariantKey, Variant>
}

function pricingCode(p: PricingPreview) {
  const features = p.features.map((feature) => `  "${feature}",`).join("\n")
  const badge = p.badge ? `\n        <Badge variant="wash">${p.badge}</Badge>` : ""
  return `import { CheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const features = [
${features}
]

export function PricingCard() {
  return (
    <div className="w-full max-w-xs rounded-lg bg-card p-5 shadow-ring">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-title font-medium">${p.plan}</h3>${badge}
      </div>
      <p className="mt-1 text-ui text-muted-foreground">${p.blurb}</p>
      <p className="mt-4 text-figure">${p.price}</p>
      <p className="text-caption text-muted-foreground">${p.period}</p>
      <ul className="mt-4 flex flex-col gap-2">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-2 text-ui">
            <CheckIcon aria-hidden className="size-4 text-ok" />
            {feature}
          </li>
        ))}
      </ul>
      <Button className="mt-5 w-full">${p.cta}</Button>
    </div>
  )
}
`
}

const PRICING: Record<VariantKey, PricingPreview> = {
  base: {
    plan: "Pro",
    badge: "Most popular",
    blurb: "For teams that write together every day.",
    price: "$12",
    period: "per seat a month",
    features: ["Unlimited notes and history", "Offline mode on every device", "Shared spaces with guest access", "Priority support"],
    cta: "Start free trial",
  },
  short: {
    plan: "Pro",
    blurb: "Everything your team needs.",
    price: "$12",
    period: "per seat a month",
    features: ["Unlimited notes", "Offline mode"],
    cta: "Start free trial",
  },
  alt: {
    plan: "Pro yearly",
    badge: "Save 20%",
    blurb: "For teams that write together every day, billed once a year.",
    price: "$10",
    period: "per seat a month, billed yearly",
    features: ["Unlimited notes and history", "Offline mode on every device", "Shared spaces with guest access", "Priority support"],
    cta: "Choose yearly",
  },
}

const ARTIFACTS: ArtifactScript[] = [
  {
    id: "launch-post",
    title: "Launch post: Offline mode",
    filename: "offline-mode-launch.md",
    kind: "doc",
    language: "md",
    keywords: /post|announce|launch|blog|article|newsletter|offline/i,
    variants: {
      base: {
        key: "base",
        reply: "I drafted the launch post in the canvas. It opens with the problem, lists the three changes, then covers setup and what comes next.",
        content: `# Offline mode is here

Your notes now work everywhere, even where the signal doesn't. Starting today, every Tally workspace keeps a copy of your recent notes on the device, so you can open, search and edit them on a plane, in a basement or on a train between stations.

## What changes

- **Open anything from the last 90 days**, images and attachments included.
- **Edit without waiting.** Changes save to the device first and sync the moment you reconnect.
- **No surprise conflicts.** If a teammate edited the same note, Tally keeps both versions side by side and lets you pick.

## How to turn it on

Offline mode is on by default for new workspaces. For existing ones, open **Settings**, choose **Storage** and switch on *Keep notes on this device*. The first sync takes a minute or two on a typical connection.

## What comes next

Offline search across attachments arrives next month, and selective sync for very large workspaces after that. Tell us what you would use it for at feedback@tally.app.`,
      },
      short: {
        key: "short",
        reply: "Cut it to two short paragraphs. The setup steps stayed and the roadmap went.",
        content: `# Offline mode is here

Tally now works without a connection. Your last 90 days of notes live on the device, edits save locally and sync when you are back online, and if a teammate changed the same note you will see both versions side by side.

It is on by default for new workspaces. For existing ones, open **Settings**, then **Storage**, and switch on *Keep notes on this device*.`,
      },
      alt: {
        key: "alt",
        reply: "Rewrote it in a warmer voice with a short story up front. The facts and setup steps are unchanged.",
        content: `# Take your notes off the grid

We have all been there. The train dips into a tunnel, the cafe Wi-Fi gives up, and the note you need will not load. Not anymore.

Starting today, Tally keeps your recent notes right on your device. Open them, search them and keep writing, wherever you are. When you are back online, everything syncs quietly in the background.

## A few things we are proud of

- Your last **90 days** of notes, images included, are always within reach.
- Edits never wait on the network.
- If you and a teammate change the same note, you both keep your work. Tally shows the versions side by side.

Turn it on in **Settings**, under **Storage**. Happy writing, wherever that is.`,
      },
    },
  },
  {
    id: "pricing-card",
    title: "Pricing card",
    filename: "pricing-card.tsx",
    kind: "react",
    language: "tsx",
    keywords: /react|component|pricing|html|tsx|jsx|card/i,
    variants: {
      base: {
        key: "base",
        reply: "Here is a pricing card built from Poteto parts. Switch to Preview to see it rendered, or Code to copy it.",
        content: pricingCode(PRICING.base),
        preview: PRICING.base,
      },
      short: {
        key: "short",
        reply: "Trimmed the card to two features and a shorter blurb, and dropped the badge so the price leads.",
        content: pricingCode(PRICING.short),
        preview: PRICING.short,
      },
      alt: {
        key: "alt",
        reply: "Switched the card to yearly billing with a savings badge and a matching call to action.",
        content: pricingCode(PRICING.alt),
        preview: PRICING.alt,
      },
    },
  },
]

const SUGGESTIONS = ["Draft a launch post for offline mode", "Build a pricing card in React"]
const EDIT_SUGGESTIONS = ["Make it shorter", "Try a different take"]

export { ARTIFACTS, SUGGESTIONS, EDIT_SUGGESTIONS }
export type { ArtifactScript, Variant, VariantKey, PricingPreview }
