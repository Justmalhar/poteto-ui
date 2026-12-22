"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { price, usd, type BillingInterval, type Plan, type Subscription } from "@/components/templates/plans-billing-data"

type PlanChange = { plan: Plan; interval: BillingInterval; kind: "upgrade" | "downgrade" | "interval" }

function changeKind(plans: Plan[], from: Subscription, to: { plan: Plan; interval: BillingInterval }): PlanChange["kind"] | null {
  const a = plans.findIndex((p) => p.id === from.plan)
  const b = plans.findIndex((p) => p.id === to.plan.id)
  if (a === b) return from.interval === to.interval ? null : "interval"
  return b > a ? "upgrade" : "downgrade"
}

const LABEL = { upgrade: "Upgrade", downgrade: "Downgrade", interval: "" } as const

type PlanGridProps = React.ComponentProps<"section"> & {
  plans: Plan[]
  current: Subscription
  /** A change that takes effect at renewal. */
  scheduled: Subscription | null
  onChoose: (change: PlanChange) => void
}

function PlanGrid({ plans, current, scheduled, onChoose, ...props }: PlanGridProps) {
  const [interval, setBilling] = React.useState<BillingInterval>(current.interval)
  const saving = Math.round((1 - plans[plans.length - 1].yearly / plans[plans.length - 1].monthly) * 100)

  return (
    <DashboardPanel
      title="Plans"
      description={`Yearly billing saves ${saving}%. Upgrades start now, downgrades at renewal.`}
      action={
        <ToggleGroup value={[interval]} onValueChange={(v: string[]) => v[0] && setBilling(v[0] as BillingInterval)} aria-label="Billing interval" size="sm">
          <ToggleGroupItem value="monthly">Monthly</ToggleGroupItem>
          <ToggleGroupItem value="yearly">Yearly</ToggleGroupItem>
        </ToggleGroup>
      }
      {...props}
    >
      <ul className="grid grid-cols-1 gap-3 @2xl/panel:grid-cols-3">
        {plans.map((plan) => {
          const kind = changeKind(plans, current, { plan, interval })
          const isCurrent = kind === null
          const isScheduled = scheduled?.plan === plan.id && scheduled.interval === interval
          const amount = price(plan, interval)
          return (
            <li
              key={plan.id}
              aria-current={isCurrent || undefined}
              className={cn("flex min-w-0 flex-col gap-4 rounded-md p-4 shadow-ring", isCurrent && "bg-wash-faint shadow-[0_0_0_1px_var(--ring)]")}
            >
              <div className="flex flex-col gap-1">
                <div className="flex min-h-[22px] items-center justify-between gap-2">
                  <h3 className="text-title font-medium text-foreground">{plan.name}</h3>
                  {isCurrent && <Badge variant="secondary" className="bg-wash-on">Current</Badge>}
                  {isScheduled && <Badge variant="warn">Starts at renewal</Badge>}
                </div>
                <p className="text-ui text-muted-foreground">{plan.tagline}</p>
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="flex items-baseline gap-1">
                  <span className="text-figure font-medium tracking-tight text-foreground">{usd.format(amount)}</span>
                  <span className="text-ui text-muted-foreground">a month</span>
                </p>
                <p className="text-caption text-muted-foreground">
                  {amount === 0 ? "Free forever" : interval === "yearly" ? `${usd.format(amount * 12)} billed yearly` : "Billed monthly"}
                </p>
              </div>
              <ul className="flex flex-1 flex-col gap-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-ui text-foreground">
                    <CheckIcon aria-hidden className="mt-0.5 size-3.5 shrink-0 text-ink-3" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button
                variant={kind === "upgrade" ? "default" : "secondary"}
                disabled={isCurrent || isScheduled}
                onClick={() => kind && onChoose({ plan, interval, kind })}
                className="w-full"
              >
                {isCurrent ? "Current plan" : isScheduled ? "Scheduled" : kind === "interval" ? `Switch to ${interval}` : `${LABEL[kind!]} to ${plan.name}`}
              </Button>
            </li>
          )
        })}
      </ul>
    </DashboardPanel>
  )
}

export { PlanGrid, changeKind }
export type { PlanChange }
