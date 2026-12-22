"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PlanCard, TONE, type Surface } from "@/components/sections/pricing-section-card"
import { ENTERPRISE, PLANS, type Billing, type EnterpriseOffer, type PricingPlan } from "@/components/sections/pricing-section-data"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type PricingSectionProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  plans?: PricingPlan[]
  enterprise?: EnterpriseOffer | null
  defaultBilling?: Billing
  currency?: string
  surface?: Surface
  note?: React.ReactNode
  onSelectPlan?: (plan: PricingPlan, billing: Billing) => void
}

const COLUMNS: Record<number, string> = {
  1: "max-w-[440px]",
  2: "max-w-[440px] @2xl:max-w-[880px] @2xl:grid-cols-2",
  3: "max-w-[440px] @2xl:max-w-none @2xl:grid-cols-3",
  4: "max-w-[440px] @3xl:max-w-none @3xl:grid-cols-2 @5xl:grid-cols-4",
}

function savingsPercent(plans: PricingPlan[]) {
  return Math.max(0, ...plans.map((plan) => (plan.price && plan.price.monthly > 0 ? Math.round((1 - plan.price.yearly / plan.price.monthly) * 100) : 0)))
}

function EnterpriseRow({ offer, surface }: { offer: EnterpriseOffer; surface: Surface }) {
  return (
    <article
      aria-label={offer.name}
      className={cn("flex flex-col gap-6 rounded-lg bg-card p-6 @3xl:flex-row @3xl:items-center @3xl:gap-10", TONE[surface].plain)}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className="text-title font-medium">{offer.name}</h3>
        <p className="max-w-lg text-ui font-normal text-pretty text-muted-foreground">{offer.description}</p>
      </div>
      <ul className="grid grid-cols-1 gap-x-6 gap-y-3 @md:grid-cols-2 @3xl:shrink-0">
        {offer.features.map((feature) => (
          <li key={feature} className="flex items-center gap-3 text-ui">
            <CheckIcon aria-hidden className="size-4 shrink-0" />
            {feature}
          </li>
        ))}
      </ul>
      <Button
        size="lg"
        variant="secondary"
        className="shrink-0 self-start @3xl:self-center"
        {...(offer.href ? { nativeButton: false, render: <a href={offer.href} /> } : {})}
      >
        {offer.cta}
      </Button>
    </article>
  )
}

function PricingSection({
  eyebrow = "Pricing",
  title = "Pay for the assistant you use.",
  description = "Start free. Upgrade when Poteto becomes part of your day, and bring your team when it becomes part of theirs.",
  plans = PLANS,
  enterprise = null,
  defaultBilling = "yearly",
  currency = "USD",
  surface = "background",
  note = "Prices in US dollars. Local taxes are added at checkout.",
  onSelectPlan,
  className,
  ...props
}: PricingSectionProps) {
  const id = React.useId()
  const [billing, setBilling] = React.useState<Billing>(defaultBilling)
  const savings = savingsPercent(plans)

  return (
    <section
      data-slot="pricing-section"
      aria-labelledby={id}
      className={cn("@container w-full text-foreground", surface === "stage" ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />

        {savings > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {/* The grey stage swallows a wash track, so on it the track steps up to wash-on. */}
            <ToggleGroup
              aria-label="Billing period"
              value={[billing]}
              onValueChange={(value) => value[0] && setBilling(value[0] as Billing)}
              className={cn(surface === "stage" && "data-[variant=default]:bg-wash-on dark:data-[variant=default]:bg-wash")}
            >
              <ToggleGroupItem value="monthly" className="px-4">Monthly</ToggleGroupItem>
              <ToggleGroupItem value="yearly" className="px-4">Yearly</ToggleGroupItem>
            </ToggleGroup>
            <Badge variant="ok" className={cn(surface === "stage" && "[--card:var(--pt-stage)]")}>Save up to {savings}% yearly</Badge>
          </div>
        )}

        <div className={cn("mt-10 grid w-full gap-3", COLUMNS[Math.min(plans.length, 4)])}>
          {plans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} billing={billing} currency={currency} surface={surface} onSelect={onSelectPlan} />
          ))}
        </div>

        {enterprise && (
          <div className={cn("mt-3 w-full", plans.length === 2 && "max-w-[440px] @2xl:max-w-[880px]", plans.length === 3 && "max-w-[440px] @2xl:max-w-none")}>
            <EnterpriseRow offer={enterprise} surface={surface} />
          </div>
        )}

        {note && <p className="mt-8 text-center text-caption text-balance text-muted-foreground">{note}</p>}
      </div>
    </section>
  )
}

export { PricingSection, ENTERPRISE }
export type { PricingSectionProps }
