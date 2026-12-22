"use client"

import * as React from "react"
import { BellIcon, BoxIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { UptimeTracker, type UptimeService } from "@/components/dashboard/uptime-tracker"
import { FooterNewsletter } from "@/components/sections/site-footer-controls"
import { HealthIcon, HistoryPanel, IncidentCard, IncidentStart, PlannedPanel, ServiceTable } from "@/components/templates/status-page-parts"
import {
  HISTORY,
  INCIDENTS,
  PLANNED,
  REGIONS,
  SERVICES,
  UPTIME,
  rank,
  worstOf,
  type Health,
  type PastIncident,
  type PlannedWork,
  type StatusIncident,
  type StatusService,
} from "@/components/templates/status-page-data"

type StatusPageProps = Omit<React.ComponentProps<"div">, "children"> & {
  brand?: { name: string; mark?: React.ReactNode; href?: string }
  regions?: string[]
  services?: StatusService[]
  /** What is wrong now. The worst one becomes the headline. */
  incidents?: StatusIncident[]
  planned?: PlannedWork[]
  uptime?: UptimeService[]
  history?: PastIncident[]
  /** When the numbers were measured, already formatted. */
  updated?: string
  /** Called with a valid address. Reject to show the error. Leave it out to hide the button. */
  onSubscribe?: (email: string) => void | Promise<void>
  support?: { label: string; href: string } | null
}

// Trouble we measured before anyone wrote an incident. Saying so beats a green page that customers know is wrong.
const MEASURED: Record<Health, { title: string; text: string }> = {
  ok: { title: "Everything works", text: "All models answer at their usual speed and quality." },
  none: { title: "We have no measurements right now", text: "Our checks are not reporting. Your requests may be fine." },
  maintenance: { title: "Planned work is under way", text: "Nothing is broken. The work ends at the time shown below." },
  slow: { title: "Some answers start slowly", text: "Our checks see it too. A first update follows shortly." },
  weak: { title: "Some answers are weaker than usual", text: "Our checks see it too. A first update follows shortly." },
  partial: { title: "Some requests fail", text: "Our checks see it too. A first update follows shortly." },
  outage: { title: "Part of the service is down", text: "Our checks see it too. A first update follows shortly." },
}

function StatusPage({
  brand = { name: "Russet", mark: <BoxIcon aria-hidden className="size-5" />, href: "#" },
  regions = REGIONS,
  services = SERVICES,
  incidents = INCIDENTS,
  planned = PLANNED,
  uptime = UPTIME,
  history = HISTORY,
  updated = "Checked at 09:52 UTC",
  onSubscribe,
  support = { label: "Contact support", href: "#support" },
  className,
  ...props
}: StatusPageProps) {
  const sorted = [...incidents].sort((a, b) => rank(b.state) - rank(a.state))
  const [first, ...others] = sorted
  const measured = worstOf(services.flatMap((service) => service.cells))
  const elsewhere = services.filter((service) => worstOf(service.cells) === "ok").map((service) => service.name)

  return (
    <div data-slot="status-page" className={cn("h-full min-h-0 w-full overflow-y-auto bg-stage text-foreground", className)} {...props}>
      <div className="@container mx-auto flex w-full max-w-[984px] flex-col px-3 pb-12">
        <header className="flex h-16 items-center gap-3 px-1">
          <a href={brand.href ?? "#"} className="focus-ring -mx-1 flex h-9 min-w-0 items-center gap-1.5 rounded-full px-1 font-display text-title font-semibold">
            {brand.mark}
            <span className="truncate">{brand.name} status</span>
          </a>
          <div className="ms-auto flex shrink-0 items-center gap-2 [--card:var(--pt-stage)]">
            {support && (
              <Button variant="ghost" nativeButton={false} render={<a href={support.href} />} className="hidden text-ink-64 hover:text-foreground @lg:inline-flex">
                {support.label}
              </Button>
            )}
            {onSubscribe && (
              <Popover>
                <PopoverTrigger render={<Button variant="default" />}>
                  <BellIcon data-icon="inline-start" aria-hidden />
                  Get updates
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-5 pb-3">
                  <FooterNewsletter title="Hear it from us first" description="One email when something breaks and one when it is fixed." onSubscribe={onSubscribe} successText={(email) => <>Done. News goes to {email}.</>} />
                </PopoverContent>
              </Popover>
            )}
          </div>
        </header>

        <div className="flex flex-col gap-3">
          <section aria-label="Current status" className="flex flex-col items-start gap-4 px-1 pt-8 pb-8 @2xl:pt-14 @2xl:pb-12">
            {first ? <IncidentStart incident={first} /> : <HealthIcon state={measured} className="size-9" />}
            <div role="status" className="flex flex-col gap-3">
              <h1 className="max-w-3xl font-display text-[32px]/[36px] font-semibold tracking-[-0.03em] text-balance @2xl:text-[48px]/[52px]">{first?.title ?? MEASURED[measured].title}</h1>
              <p className="max-w-2xl text-title/6 font-normal text-pretty text-ink-64 @2xl:text-heading/7 @2xl:font-normal">{first?.impact ?? MEASURED[measured].text}</p>
            </div>
            {first && (
              <p className="max-w-2xl text-label/6 font-normal text-pretty text-ink-64">
                {others.length > 0 && (
                  <>
                    Also open: <a href={`#${others[0].id}`} className="rounded-xs text-foreground underline decoration-rule underline-offset-4 outline-none hover:decoration-current focus-visible:shadow-focus">{others[0].title}</a>{others.length > 1 && ` and ${others.length - 1} more`}.{" "}
                  </>
                )}
                {elsewhere.length > 0 ? `${new Intl.ListFormat("en-US").format(elsewhere)} ${elsewhere.length > 1 ? "work" : "works"} as usual.` : "Every service is affected."}
              </p>
            )}
          </section>

          {sorted.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} lead={incident === first} />
          ))}
          <ServiceTable services={services} regions={regions} updated={updated} />
          {planned.length > 0 && <PlannedPanel planned={planned} />}
          {uptime.length > 0 && <UptimeTracker title="The last 90 days" description="Point at a day, or use the arrow keys" services={uptime} />}
          {history.length > 0 && <HistoryPanel history={history} />}
        </div>
      </div>
    </div>
  )
}

export { StatusPage }
export type { StatusPageProps }
