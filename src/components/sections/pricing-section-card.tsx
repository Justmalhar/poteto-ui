"use client"

import { CheckIcon, MinusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Billing, PricingPlan } from "@/components/sections/pricing-section-data"

type Surface = "background" | "stage"

// Each card points --card at the tone it shows, so wash fills and buttons inside mix against what is really behind them.
// The recommended plan is the one filled slab; the rest are open, edged by a hairline.
const TONE: Record<Surface, { plain: string; picked: string }> = {
  background: { plain: "[--card:var(--background)] shadow-ring", picked: "[--card:var(--pt-stage)] dark:[--card:var(--pt-surface)]" },
  stage: { plain: "[--card:var(--pt-stage)] shadow-ring", picked: "" },
}

// Inter's tabular figures keep the rolling digits tight; the display face spaces them apart.
const FIGURE = "text-[44px]/[48px] font-medium tracking-[-0.02em]"

function currencyFormat(currency: string): Intl.NumberFormatOptions {
  return { style: "currency", currency, maximumFractionDigits: 0 }
}

function FeatureList({ features }: { features: PricingPlan["features"] }) {
  return (
    <ul className="flex flex-col gap-3 pt-6 shadow-[0_-1px_0_var(--border)]">
      {features.map((feature) => {
        const included = feature.included !== false
        return (
          <li key={feature.label} className={cn("flex gap-3 text-ui", included ? "text-foreground" : "text-muted-foreground")}>
            {included ? (
              <CheckIcon aria-hidden className="mt-px size-4 shrink-0 text-foreground" />
            ) : (
              <MinusIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
            )}
            <span className="text-pretty">
              {!included && <span className="sr-only">Not included: </span>}
              {feature.label}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

type PlanCardProps = {
  plan: PricingPlan
  billing: Billing
  currency: string
  surface: Surface
  onSelect?: (plan: PricingPlan, billing: Billing) => void
}

function PlanCard({ plan, billing, currency, surface, onSelect }: PlanCardProps) {
  const format = currencyFormat(currency)
  const money = new Intl.NumberFormat("en-US", format)
  const price = plan.price
  const amount = price ? price[billing] : 0
  const saved = price ? (price.monthly - price.yearly) * 12 : 0

  let terms = "Pricing to fit your organisation"
  if (price && price.monthly === 0) terms = "Free forever, no card needed"
  else if (price && billing === "yearly") terms = `${money.format(price.yearly * 12)} billed yearly${saved > 0 ? `, save ${money.format(saved)}` : ""}`
  else if (price) terms = "Billed monthly, cancel anytime"

  return (
    <article
      aria-label={plan.recommended ? `${plan.name}, recommended` : plan.name}
      className={cn(
        "row-span-4 grid grid-rows-subgrid gap-6 rounded-lg bg-card p-6",
        plan.recommended ? TONE[surface].picked : TONE[surface].plain
      )}
    >
      <header className="flex flex-col gap-2">
        <div className="flex min-h-[22px] items-center justify-between gap-3">
          <h3 className="text-title font-medium">{plan.name}</h3>
          {plan.badge && <Badge variant={plan.recommended ? "default" : "wash"}>{plan.badge}</Badge>}
        </div>
        <p className="text-ui font-normal text-pretty text-muted-foreground">{plan.description}</p>
      </header>

      <div className="flex flex-col gap-1">
        <p className="flex flex-wrap items-baseline gap-x-2">
          {price ? (
            <NumberTicker
              value={amount}
              format={format}
              className={FIGURE}
            />
          ) : (
            <span className={FIGURE}>Custom</span>
          )}
          {price && price.monthly > 0 && <span className="text-ui text-muted-foreground">{plan.unit ?? "a month"}</span>}
        </p>
        {/* A unit that wraps in one card must not push its terms off the line the other cards share. */}
        <p className="mt-auto text-caption text-muted-foreground">{terms}</p>
      </div>

      <Button
        size="lg"
        variant={plan.recommended ? "default" : "secondary"}
        className="w-full self-start"
        onClick={() => onSelect?.(plan, billing)}
        {...(plan.href ? { nativeButton: false, render: <a href={plan.href} /> } : {})}
      >
        {plan.cta}
      </Button>

      <FeatureList features={plan.features} />
    </article>
  )
}

export { PlanCard, TONE, FIGURE }
export type { Surface }
