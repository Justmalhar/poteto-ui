"use client"

import * as React from "react"
import { CheckIcon, MinusIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import {
  COMPARE_GROUPS,
  COMPARE_PLANS,
  type CompareGroup,
  type ComparePlan,
  type CompareValue,
} from "@/components/sections/pricing-table-data"
import { SECTION_COLUMN, SECTION_PAD, SectionIntro } from "@/components/sections/marketing-copy"

type PricingTableProps = Omit<React.ComponentProps<"section">, "title"> & {
  eyebrow?: React.ReactNode
  title?: React.ReactNode
  description?: React.ReactNode
  plans?: ComparePlan[]
  groups?: CompareGroup[]
  surface?: "background" | "stage"
  onSelectPlan?: (plan: ComparePlan) => void
}

// Every sticky cell needs an opaque fill so rows slide under it; the picked column carries its tone all the way down.
const cellTone = (plan: ComparePlan) => (plan.recommended ? "bg-wash-faint" : "bg-card")
const PIN = "sticky left-0 bg-card shadow-[inset_-1px_0_0_var(--border)]"

function Cell({ value }: { value: CompareValue }) {
  if (value === true)
    return (
      <>
        <CheckIcon aria-hidden className="size-4" />
        <span className="sr-only">Included</span>
      </>
    )
  if (value === false)
    return (
      <>
        <MinusIcon aria-hidden className="size-4 text-ink-3" />
        <span className="sr-only">Not included</span>
      </>
    )
  return <span>{value}</span>
}

function FeatureName({ feature, hint }: { feature: string; hint?: string }) {
  if (!hint) return <span>{feature}</span>
  return (
    <Tooltip>
      <TooltipTrigger className="focus-ring cursor-help rounded-xs text-left underline decoration-rule decoration-dotted underline-offset-4 transition-colors duration-[160ms] hover:decoration-ink-52">
        {feature}
      </TooltipTrigger>
      <TooltipContent side="right" className="max-w-60">
        {hint}
      </TooltipContent>
    </Tooltip>
  )
}

function PricingTable({
  eyebrow = "Compare plans",
  title = "Everything in every plan.",
  description = "Each row is something you can use on day one. Hover a feature name for what it does.",
  plans = COMPARE_PLANS,
  groups = COMPARE_GROUPS,
  surface = "background",
  onSelectPlan,
  className,
  ...props
}: PricingTableProps) {
  const id = React.useId()

  return (
    <section
      data-slot="pricing-table"
      aria-labelledby={id}
      className={cn("@container w-full min-w-0 text-foreground", surface === "stage" ? "bg-stage" : "bg-background", className)}
      {...props}
    >
      <div className={cn(SECTION_COLUMN, SECTION_PAD, "flex flex-col items-center")}>
        <SectionIntro id={id} eyebrow={eyebrow} title={title} description={description} />

        <TooltipProvider>
          {/* Its own scroll box in both axes: the plan header sticks to its top and the feature column to its left. */}
          <div
            role="region"
            aria-label="Plan comparison"
            tabIndex={0}
            className={cn(
              "focus-ring relative mt-12 max-h-[640px] w-full overflow-auto overscroll-x-contain rounded-lg bg-card",
              surface === "background" && "[--card:var(--background)] shadow-ring"
            )}
          >
            <table className="w-full border-separate border-spacing-0 text-left text-ui @5xl:table-fixed">
              <caption className="sr-only">Features by plan</caption>
              <colgroup>
                <col className="w-[150px] @2xl:w-[200px] @4xl:w-[260px]" />
                {plans.map((plan) => (
                  <col key={plan.id} className="min-w-[136px]" />
                ))}
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className={cn(PIN, "top-0 z-30 min-w-32 p-4 align-bottom shadow-[inset_-1px_0_0_var(--border),inset_0_-1px_0_var(--border)]")}>
                    <span className="sr-only">Feature</span>
                  </th>
                  {plans.map((plan) => (
                    <th
                      key={plan.id}
                      scope="col"
                      className={cn("sticky top-0 z-20 p-4 align-bottom font-normal shadow-[inset_0_-1px_0_var(--border)]", plan.recommended ? "min-w-44" : "min-w-[136px]", cellTone(plan))}
                    >
                      <div className="flex flex-col gap-3">
                        <div className="flex min-h-[22px] flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-label font-medium">{plan.name}</span>
                          {plan.recommended && <Badge>Recommended</Badge>}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-heading font-medium whitespace-nowrap">{plan.price}</span>
                          <span className="text-caption text-muted-foreground">{plan.unit ?? "\u00a0"}</span>
                        </div>
                        <Button
                          size="sm"
                          variant={plan.recommended ? "default" : "secondary"}
                          className="w-full"
                          onClick={() => onSelectPlan?.(plan)}
                          {...(plan.href ? { nativeButton: false, render: <a href={plan.href} /> } : {})}
                        >
                          {plan.cta}
                        </Button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map((group) => (
                <tbody key={group.title}>
                  <tr>
                    <th scope="rowgroup" className={cn(PIN, "z-10 px-4 pt-8 pb-3 text-label font-medium")}>
                      {group.title}
                    </th>
                    {plans.map((plan) => (
                      <td key={plan.id} aria-hidden className={cellTone(plan)} />
                    ))}
                  </tr>
                  {group.rows.map((row) => (
                    <tr key={row.feature} className="group/row">
                      <th
                        scope="row"
                        className={cn(PIN, "z-10 px-4 py-3 align-top font-normal text-muted-foreground shadow-[inset_-1px_0_0_var(--border),inset_0_1px_0_var(--border)]")}
                      >
                        <FeatureName feature={row.feature} hint={row.hint} />
                      </th>
                      {plans.map((plan) => (
                        <td key={plan.id} className={cn("px-4 py-3 align-top shadow-[inset_0_1px_0_var(--border)]", cellTone(plan))}>
                          <Cell value={row.values[plan.id] ?? false} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </TooltipProvider>
      </div>
    </section>
  )
}

export { PricingTable }
export type { PricingTableProps }
