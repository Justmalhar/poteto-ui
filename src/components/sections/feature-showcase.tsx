"use client"

import * as React from "react"
import { BrainIcon, CheckIcon, LineChartIcon, ShieldCheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ApprovalVignette, ReasoningVignette, StockVignette } from "@/components/sections/feature-showcase-vignettes"
import { EYEBROW, SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type ShowcaseItem = {
  id: string
  label: string
  icon?: React.ReactNode
  eyebrow?: React.ReactNode
  title: string
  description: string
  points?: string[]
  media: React.ReactNode
}

type FeatureShowcaseProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  items?: ShowcaseItem[]
  variant?: "rows" | "tabs"
}

const ITEMS: ShowcaseItem[] = [
  {
    id: "reasoning",
    label: "Reasoning",
    icon: <BrainIcon />,
    eyebrow: "Shows its thinking",
    title: "See why, not just what.",
    description: "Poteto thinks out loud while it works, then folds the thought away so the answer stays short.",
    points: ["Open the thought to check any step", "Duration shown on every reply", "Folds itself when the answer lands"],
    media: <ReasoningVignette />,
  },
  {
    id: "approval",
    label: "Approvals",
    icon: <ShieldCheckIcon />,
    eyebrow: "Asks before it acts",
    title: "Nothing leaves without a yes.",
    description: "Emails, payments and writes to your systems stop for approval, with the exact command in full view.",
    points: ["Enter approves and Escape denies", "The whole command is shown, never truncated", "Every decision is logged for admins"],
    media: <ApprovalVignette />,
  },
  {
    id: "answers",
    label: "Live answers",
    icon: <LineChartIcon />,
    eyebrow: "Answers you can use",
    title: "Cards, not walls of text.",
    description: "When the answer is data, Poteto draws it: a quote with its trend, a forecast, a table you can sort.",
    points: ["Numbers roll in and charts follow the data", "Actions sit right on the card", "Sources and timestamps on every answer"],
    media: <StockVignette />,
  },
]

function Points({ points }: { points: string[] }) {
  return (
    <ul className="mt-6 flex flex-col gap-2.5">
      {points.map((point) => (
        <li key={point} className="flex items-start gap-2.5 text-label font-normal text-pretty text-foreground">
          <span aria-hidden className="mt-px grid size-[18px] shrink-0 place-items-center rounded-full bg-wash">
            <CheckIcon className="size-3 text-foreground" strokeWidth={2.5} />
          </span>
          {point}
        </li>
      ))}
    </ul>
  )
}

function ItemCopy({ item }: { item: ShowcaseItem }) {
  return (
    <div className="flex min-w-0 flex-col items-start">
      {item.eyebrow && <p className={EYEBROW}>{item.eyebrow}</p>}
      <h3 className="mt-3 font-display text-[28px]/[32px] font-semibold tracking-[-0.03em] text-balance @2xl:text-[36px]/[40px]">{item.title}</h3>
      <p className="mt-4 max-w-md text-title font-normal text-pretty text-muted-foreground">{item.description}</p>
      {item.points && item.points.length > 0 && <Points points={item.points} />}
    </div>
  )
}

function FeatureShowcase({
  eyebrow = "How it works",
  title = "An assistant you can watch work.",
  description = "Three things every Poteto reply does that a plain chatbot does not.",
  items = ITEMS,
  variant = "rows",
  className,
  ...props
}: FeatureShowcaseProps) {
  const id = React.useId()
  return (
    <section data-slot="feature-showcase" aria-labelledby={id} className={cn("@container w-full bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, SECTION_PAD)}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />
        {variant === "tabs" ? (
          <Tabs defaultValue={items[0]?.id} className="mt-12 items-center gap-10 @3xl:mt-16">
            <TabsList aria-label="Features" className="no-scrollbar max-w-full justify-start overflow-x-auto [&_svg]:hidden @md:[&_svg]:block">
              {items.map((item) => (
                <TabsTrigger key={item.id} value={item.id} className="shrink-0">
                  {item.icon}
                  {item.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {items.map((item) => (
              <TabsContent
                key={item.id}
                value={item.id}
                className="grid w-full items-center gap-10 animate-in fade-in duration-[220ms] @2xl:grid-cols-2 @4xl:gap-16 motion-reduce:animate-none"
              >
                <ItemCopy item={item} />
                <div className="min-w-0">{item.media}</div>
              </TabsContent>
            ))}
          </Tabs>
        ) : (
          <div className="mt-14 flex flex-col gap-20 @3xl:mt-20 @3xl:gap-28">
            {items.map((item, index) => (
              <div key={item.id} className="grid items-center gap-10 @2xl:grid-cols-2 @4xl:gap-16">
                <div className={cn(index % 2 === 1 && "@2xl:order-2")}>
                  <ItemCopy item={item} />
                </div>
                <div className="min-w-0">{item.media}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export { FeatureShowcase, ITEMS as SHOWCASE_ITEMS }
export type { FeatureShowcaseProps, ShowcaseItem }
