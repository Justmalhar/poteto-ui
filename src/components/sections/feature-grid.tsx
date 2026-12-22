import * as React from "react"
import { BrainIcon, GaugeIcon, LockIcon, PlugIcon, QuoteIcon, ShieldCheckIcon, WorkflowIcon, PenLineIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type Feature = { icon: React.ReactNode; title: string; description: string }
type FeaturedFeature = Feature & { media: React.ReactNode }

type FeatureGridProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  items?: Feature[]
  variant?: "plain" | "cards" | "spotlight"
  columns?: 3 | 4
  featured?: FeaturedFeature
}

const FEATURES: Feature[] = [
  { icon: <QuoteIcon />, title: "Cites every claim", description: "Each answer links to the page, row or line it came from, so checking takes one click." },
  { icon: <ShieldCheckIcon />, title: "Asks before it acts", description: "Anything that writes, sends or spends waits for your approval, with the exact command shown." },
  { icon: <BrainIcon />, title: "Remembers what matters", description: "Keeps the preferences you confirm and forgets any of them the moment you ask." },
  { icon: <WorkflowIcon />, title: "Finishes multi-step work", description: "Plans the steps, calls the tools and reports back with the result, not a to\u2011do list." },
  { icon: <PlugIcon />, title: "Reads your whole stack", description: "Docs, drives, repos and databases connect in minutes and stay read\u2011only by default." },
  { icon: <GaugeIcon />, title: "Shows what it costs", description: "Tokens, time and spend on every run, in plain numbers you can export." },
  { icon: <LockIcon />, title: "Private by default", description: "Your workspace never trains a model, and admins choose where data is stored." },
  { icon: <PenLineIcon />, title: "Writes in your voice", description: "Learns your team's tone from what you have shipped and drafts to match it." },
]

const COLUMNS = {
  3: "@xl:grid-cols-2 @3xl:grid-cols-3",
  4: "@xl:grid-cols-2 @3xl:grid-cols-3 @5xl:grid-cols-4",
} as const

function FeatureIcon({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-sm bg-wash text-foreground [&_svg]:size-[18px]", className)}>
      {children}
    </span>
  )
}

function FeatureItem({ feature, card }: { feature: Feature; card?: boolean }) {
  return (
    <li className={cn("flex flex-col gap-4", card && "rounded-lg bg-card p-5 @3xl:p-6")}>
      <FeatureIcon>{feature.icon}</FeatureIcon>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-title font-medium text-foreground">{feature.title}</h3>
        <p className="text-ui font-normal text-pretty text-muted-foreground">{feature.description}</p>
      </div>
    </li>
  )
}

function FeatureGrid({
  eyebrow = "Why Poteto",
  title = "Built to be trusted with real work.",
  description = "Every answer is sourced, every action is approved and every run is accounted for.",
  items = FEATURES.slice(0, 6),
  variant = "plain",
  columns = 3,
  featured,
  className,
  ...props
}: FeatureGridProps) {
  const id = React.useId()
  const onStage = variant !== "plain"
  return (
    <section
      data-slot="feature-grid"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", onStage ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, SECTION_PAD)}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        <ul
          className={cn(
            "mt-12 grid grid-cols-1 @3xl:mt-16",
            variant === "plain" ? "gap-x-10 gap-y-10 @3xl:gap-y-12" : "gap-3",
            variant === "spotlight" ? COLUMNS[3] : COLUMNS[columns],
            // An odd count leaves one card alone in the two column step; let it take the full row there.
            variant === "spotlight" && items.length % 2 === 1 && "@xl:[&>li:last-child]:col-span-2 @3xl:[&>li:last-child]:col-span-1"
          )}
        >
          {variant === "spotlight" && featured && (
            <li className="flex flex-col overflow-hidden rounded-lg bg-card @xl:col-span-2 @3xl:row-span-2">
              <div className="flex flex-col gap-4 p-5 @3xl:p-7">
                <FeatureIcon>{featured.icon}</FeatureIcon>
                <div className="flex max-w-md flex-col gap-1.5">
                  <h3 className="text-heading font-medium text-foreground">{featured.title}</h3>
                  <p className="text-label font-normal text-pretty text-muted-foreground">{featured.description}</p>
                </div>
              </div>
              <div className="mx-2 mb-2 flex flex-1 items-center rounded-md p-3 shadow-ring @3xl:p-5">{featured.media}</div>
            </li>
          )}
          {items.map((feature) => (
            <FeatureItem key={feature.title} feature={feature} card={onStage} />
          ))}
        </ul>
      </div>
    </section>
  )
}

export { FeatureGrid, FeatureIcon, FEATURES }
export type { FeatureGridProps, Feature, FeaturedFeature }
