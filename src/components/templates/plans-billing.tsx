"use client"

import * as React from "react"
import { CalendarClockIcon, CheckIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Toaster, createToastManager } from "@/components/ui/toast"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { UsageMeter, type UsageCategory } from "@/components/dashboard/usage-meter"
import { BillingEmailPanel, InvoicesPanel, PaymentMethodPanel } from "@/components/templates/plans-billing-account"
import {
  BILLING_EMAIL,
  CYCLE,
  DAILY,
  INVOICES,
  PAYMENT_METHOD,
  PLANS,
  SUBSCRIPTION,
  USAGE,
  price,
  usd,
  usdCents,
  type BillingCycle,
  type Invoice,
  type PaymentMethod,
  type Plan,
  type Subscription,
} from "@/components/templates/plans-billing-data"
import { PlanGrid, type PlanChange } from "@/components/templates/plans-billing-plans"

const CONFIRM_MS = 900
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

type PlansBillingProps = React.ComponentProps<"div"> & {
  plans?: Plan[]
  defaultSubscription?: Subscription
  cycle?: BillingCycle
  usage?: UsageCategory[]
  /** Daily credit totals for the current cycle, oldest first. */
  daily?: number[]
  invoices?: Invoice[]
  defaultPaymentMethod?: PaymentMethod
  defaultBillingEmail?: string
}

function describeChange(change: PlanChange, current: Plan, sub: Subscription, cycle: BillingCycle, used: number) {
  const next = price(change.plan, change.interval)
  const then = change.interval === "yearly" ? `${usd.format(next * 12)} a year` : `${usd.format(next)} a month`
  if (change.kind === "upgrade") {
    const today = Math.max(0, ((next - price(current, sub.interval)) * cycle.daysLeft) / cycle.days)
    return {
      title: `Upgrade to ${change.plan.name}?`,
      body: `You pay ${usdCents.format(today)} today for the ${cycle.daysLeft} days left in this cycle, then ${then} from ${cycle.renewsOn}. Your limit rises to ${compact.format(change.plan.credits)} credits right away.`,
      action: "Upgrade",
    }
  }
  if (change.kind === "interval") {
    return {
      title: `Switch to ${change.interval} billing?`,
      body: `${current.name} stays the same. From ${cycle.renewsOn} you pay ${then}.`,
      action: "Switch",
    }
  }
  const over = used > change.plan.credits
  return {
    title: change.plan.monthly === 0 ? `Cancel ${current.name}?` : `Downgrade to ${change.plan.name}?`,
    body: `You keep ${current.name} until ${cycle.renewsOn}, then move to ${change.plan.name} with ${compact.format(change.plan.credits)} credits a month.${over ? " You are above that this cycle, so agent runs pause once it starts." : ""}`,
    action: change.plan.monthly === 0 ? "Cancel plan" : "Downgrade",
  }
}

function PlansBilling({
  plans = PLANS,
  defaultSubscription = SUBSCRIPTION,
  cycle = CYCLE,
  usage = USAGE,
  daily = DAILY,
  invoices = INVOICES,
  defaultPaymentMethod = PAYMENT_METHOD,
  defaultBillingEmail = BILLING_EMAIL,
  className,
  ...props
}: PlansBillingProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const plansRef = React.useRef<HTMLElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const [toasts] = React.useState(createToastManager)
  const [sub, setSub] = React.useState(defaultSubscription)
  const [scheduled, setScheduled] = React.useState<Subscription | null>(null)
  const [change, setChange] = React.useState<PlanChange | null>(null)
  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [confirming, setConfirming] = React.useState(false)
  const [method, setMethod] = React.useState(defaultPaymentMethod)
  const [email, setEmail] = React.useState(defaultBillingEmail)

  const current = plans.find((p) => p.id === sub.plan) ?? plans[0]
  const next = scheduled && (plans.find((p) => p.id === scheduled.plan) ?? null)
  const used = usage.reduce((sum, c) => sum + c.value, 0)
  const amount = price(current, sub.interval)
  const copy = change && describeChange(change, current, sub, cycle, used)

  React.useEffect(() => {
    if (!confirming || !change) return
    const timer = setTimeout(() => {
      const target = { plan: change.plan.id, interval: change.interval }
      if (change.kind === "upgrade") {
        setSub(target)
        setScheduled(null)
        toasts.add({ title: `You are on ${change.plan.name}`, description: "New limits apply now. A receipt is on its way.", type: "success" })
      } else {
        setScheduled(target)
        toasts.add({ title: "Change scheduled", description: `${change.plan.name} ${change.interval} starts on ${cycle.renewsOn}.`, type: "success" })
      }
      setConfirming(false)
      setDialogOpen(false)
    }, CONFIRM_MS)
    return () => clearTimeout(timer)
  }, [confirming, change, cycle.renewsOn, toasts])

  const freePlan = plans.find((p) => p.monthly === 0)
  const choose = (next: PlanChange) => {
    setChange(next)
    setDialogOpen(true)
  }

  return (
    <div ref={rootRef} data-slot="plans-billing" className={cn("@container relative flex h-full min-h-0 w-full flex-col bg-stage", className)} {...props}>
      <Toaster toastManager={toasts} contained>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-3 px-3 pt-5 pb-10 @md:px-6 @md:pt-8">
            <header className="flex flex-col gap-1 px-1 pb-2">
              <h1 className="font-display text-heading font-semibold tracking-tight text-foreground @lg:text-figure">Plans and billing</h1>
              <p className="text-ui text-pretty text-muted-foreground">Your plan, what you have used this cycle, and every invoice.</p>
            </header>

            <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
              <DashboardPanel
                title="Current plan"
                description={!amount ? "No charge" : sub.interval === "yearly" ? "Billed yearly" : "Billed monthly"}
                action={next ? <Badge variant="warn">Changes {cycle.renewsOn}</Badge> : <Badge variant="ok">Active</Badge>}
              >
                <div className="flex flex-col gap-1">
                  <p className="flex items-baseline gap-2">
                    <span className="text-figure font-medium tracking-tight text-foreground">{current.name}</span>
                    {amount > 0 && <span className="text-label text-muted-foreground">{usd.format(amount)} a month</span>}
                  </p>
                  <p className="text-ui text-muted-foreground">{current.tagline}</p>
                </div>
                <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 @md/panel:grid-cols-2">
                  {current.features.map((feature) => (
                    <li key={feature} className="flex min-w-0 items-center gap-2 text-ui text-foreground">
                      <CheckIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                      <span className="truncate">{feature}</span>
                    </li>
                  ))}
                </ul>
                {next && scheduled ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-wash-faint px-3 py-2.5">
                    <CalendarClockIcon aria-hidden className="size-4 shrink-0 text-warn" />
                    <p className="min-w-0 flex-1 text-ui text-foreground">
                      Moves to {next.name} {scheduled.interval} on {cycle.renewsOn}.
                    </p>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setScheduled(null)
                        toasts.add({ title: `You are staying on ${current.name}`, description: "The scheduled change is cancelled.", type: "success" })
                      }}
                    >
                      Keep {current.name}
                    </Button>
                  </div>
                ) : (
                  <p className="text-ui text-muted-foreground">
                    {amount ? (
                      <>
                        Renews on <span className="text-foreground">{cycle.renewsOn}</span> for {usd.format(sub.interval === "yearly" ? amount * 12 : amount)}.
                      </>
                    ) : (
                      "No card is charged on this plan."
                    )}
                  </p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    onClick={() => {
                      const sc = scrollRef.current
                      const plans = plansRef.current
                      // Scroll only the template: scrollIntoView would also scroll the page around it.
                      if (sc && plans)
                        sc.scrollTo({
                          top: sc.scrollTop + plans.getBoundingClientRect().top - sc.getBoundingClientRect().top - 16,
                          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
                        })
                      plansRef.current?.querySelector<HTMLButtonElement>("button:not([disabled])")?.focus({ preventScroll: true })
                    }}
                  >
                    Change plan
                  </Button>
                  {freePlan && freePlan.id !== current.id && scheduled?.plan !== freePlan.id && (
                    <Button size="sm" variant="ghost" className="text-ink-64 hover:text-foreground" onClick={() => choose({ plan: freePlan, interval: sub.interval, kind: "downgrade" })}>
                      Cancel plan
                    </Button>
                  )}
                </div>
              </DashboardPanel>

              <UsageMeter
                title="Usage this cycle"
                plan={`${cycle.daysLeft} days left on ${current.name}`}
                categories={usage}
                limit={current.credits}
                format="compact"
                daily={daily}
                resetsOn={cycle.renewsOn}
              />
            </div>

            <PlanGrid ref={plansRef} plans={plans} current={sub} scheduled={scheduled} onChoose={choose} />

            <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
              <PaymentMethodPanel
                method={method}
                container={rootRef}
                onChange={(m) => {
                  setMethod(m)
                  toasts.add({ title: "Card updated", description: `${m.brand} ending in ${m.last4} is now your payment method.`, type: "success" })
                }}
              />
              <BillingEmailPanel email={email} onChange={setEmail} />
            </div>

            <InvoicesPanel invoices={invoices} />
          </div>
        </div>

        <AlertDialog open={dialogOpen} onOpenChange={(open) => !confirming && setDialogOpen(open)}>
          <AlertDialogContent container={rootRef}>
            {copy && (
              <>
                <AlertDialogHeader>
                  <AlertDialogTitle>{copy.title}</AlertDialogTitle>
                  <AlertDialogDescription>{copy.body}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={confirming}>Not now</AlertDialogCancel>
                  <Button variant={change?.kind === "downgrade" ? "destructive" : "default"} loading={confirming} onClick={() => setConfirming(true)}>
                    {copy.action}
                  </Button>
                </AlertDialogFooter>
              </>
            )}
          </AlertDialogContent>
        </AlertDialog>
      </Toaster>
    </div>
  )
}

export { PlansBilling }
export type { PlansBillingProps }
