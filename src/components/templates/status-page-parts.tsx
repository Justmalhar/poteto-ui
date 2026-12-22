import * as React from "react"
import { CalendarClockIcon, CircleAlertIcon, CircleCheckIcon, CircleMinusIcon, CircleXIcon, TimerIcon, TrendingDownIcon, WrenchIcon, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CopyButton } from "@/components/ui/copy-button"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import type { Health, PastIncident, PlannedWork, StatusIncident, StatusService } from "@/components/templates/status-page-data"

const LOOK: Record<Health, { label: string; icon: LucideIcon; tone: string }> = {
  ok: { label: "Working", icon: CircleCheckIcon, tone: "text-ok" },
  slow: { label: "Slow to start", icon: TimerIcon, tone: "text-warn" },
  weak: { label: "Weaker answers", icon: TrendingDownIcon, tone: "text-warn" },
  partial: { label: "Some requests fail", icon: CircleAlertIcon, tone: "text-ember" },
  outage: { label: "Down", icon: CircleXIcon, tone: "text-destructive" },
  maintenance: { label: "Planned work", icon: WrenchIcon, tone: "text-ink-3" },
  none: { label: "No data", icon: CircleMinusIcon, tone: "text-ink-3" },
}

function HealthIcon({ state, className }: { state: Health; className?: string }) {
  const { icon: Icon, tone } = LOOK[state]
  return <Icon aria-hidden className={cn("size-4 shrink-0", tone, className)} />
}

function IncidentStart({ incident }: { incident: StatusIncident }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ui font-medium">
      <HealthIcon state={incident.state} />
      {LOOK[incident.state].label}
      <span className="font-normal text-muted-foreground">{incident.started}</span>
    </p>
  )
}

/** The lead incident has its title and impact in the page's headline, so its card goes straight to what helps. */
function IncidentCard({ incident, lead = false }: { incident: StatusIncident; lead?: boolean }) {
  const { advice = [] } = incident
  return (
    <article id={incident.id} aria-label={incident.title} className="@container scroll-mt-4 rounded-xl bg-card p-2">
      {!lead && <header className="flex flex-col gap-2 px-3 pt-3 pb-5 @xl:px-4 @xl:pt-4">
        <IncidentStart incident={incident} />
        <h2 className="text-heading font-medium text-balance">
          {incident.title}
        </h2>
        <p className="max-w-2xl text-prose font-normal text-pretty text-ink-64">{incident.impact}</p>
      </header>}

      <div className={cn("grid grid-cols-1 gap-6", advice.length > 0 && "@3xl:grid-cols-2 @3xl:gap-2")}>
        {advice.length > 0 && (
          <section aria-label="What you can do now" className="flex flex-col gap-4 rounded-lg bg-wash-faint p-4 @3xl:p-5">
            <h2 className="text-ui font-medium text-muted-foreground">What you can do now</h2>
            <ul className="flex flex-col gap-5">
              {advice.map((item) => (
                <li key={item.title} className="flex flex-col gap-1">
                  <h3 className="text-label font-medium">{item.title}</h3>
                  <p className="text-ui/5 font-normal text-pretty text-ink-64">{item.text}</p>
                  {item.code && (
                    <div className="mt-1.5 flex min-h-10 items-center gap-2 rounded-sm bg-card ps-3 pe-1.5">
                      <code className="min-w-0 flex-1 truncate font-mono text-caption">{item.code}</code>
                      <CopyButton value={item.code} size="icon-sm" aria-label={`Copy ${item.code}`} />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-label="Updates" className={cn("flex flex-col gap-4 px-3 pb-3 @xl:px-4 @3xl:p-5", lead && !advice.length && "pt-3")}>
          <h2 className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-ui font-medium text-muted-foreground">
            Updates
            {incident.nextUpdate && <span className="font-normal">{incident.nextUpdate}</span>}
          </h2>
          <ol className="flex flex-col">
            {incident.updates.map((update, index) => (
              <li key={update.time} className="relative grid grid-cols-[8px_minmax(0,1fr)] gap-x-3 pb-5 last:pb-0">
                {index < incident.updates.length - 1 && <span aria-hidden className="absolute top-3.5 bottom-[-5px] left-[3.5px] w-px bg-rule" />}
                <span aria-hidden className={cn("relative mt-[5px] size-2 rounded-full", index === 0 ? "bg-foreground" : "bg-ink-36")} />
                <div className="flex flex-col gap-1">
                  <p className="flex justify-between gap-3 text-label font-medium">
                    {update.label}
                    <span className="shrink-0 text-caption/[18px] text-muted-foreground tabular-nums">{update.time}</span>
                  </p>
                  <p className="text-ui/5 font-normal text-pretty text-ink-64">{update.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </article>
  )
}

function ServiceTable({ services, regions, updated }: { services: StatusService[]; regions: string[]; updated: string }) {
  const shown = [...new Set(services.flatMap((service) => service.cells.map((cell) => cell.state)))]
  return (
    <DashboardPanel title="Right now" description={`Models show the time to the first word. ${updated}.`}>
      <div className="-mx-4 overflow-x-auto px-4 @md:-mx-5 @md:px-5" tabIndex={0} role="group" aria-label="Status by service and region">
        <table className="w-full min-w-[320px] table-fixed border-collapse text-left text-ui">
          <thead>
            <tr>
              <th scope="col" className="w-[34%] pb-2 text-caption font-medium text-muted-foreground @xl/panel:w-[40%]">
                Service
              </th>
              {regions.map((region) => (
                <th key={region} scope="col" className="pb-2 ps-2 text-caption font-medium text-muted-foreground">
                  {region}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {services.map((service) => (
              <tr key={service.name} className="border-t border-border">
                <th scope="row" className="py-3 pe-2 align-top font-medium">
                  {service.name}
                  {service.description && <span className="mt-0.5 hidden text-caption font-normal text-muted-foreground @md/panel:block">{service.description}</span>}
                </th>
                {service.cells.map((cell, index) => (
                  <td key={regions[index]} className="py-3 ps-2 align-top">
                    <span className="flex flex-col gap-1 @lg/panel:flex-row @lg/panel:items-center @lg/panel:gap-2">
                      <HealthIcon state={cell.state} />
                      <span className="sr-only">{LOOK[cell.state].label}</span>
                      {cell.detail && <span className={cn("tabular-nums", cell.state === "ok" || cell.state === "none" ? "font-normal text-muted-foreground" : "font-medium")}>{cell.detail}</span>}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul aria-label="Key" className="flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3 text-caption text-muted-foreground">
        {shown.map((state) => (
          <li key={state} className="flex items-center gap-1.5">
            <HealthIcon state={state} className="size-3.5" />
            {LOOK[state].label}
          </li>
        ))}
      </ul>
    </DashboardPanel>
  )
}

function PlannedPanel({ planned }: { planned: PlannedWork[] }) {
  return (
    <DashboardPanel title="Planned work">
      <ul className="flex flex-col gap-4">
        {planned.map((work) => (
          <li key={work.id} className="flex gap-3">
            <CalendarClockIcon aria-hidden className="mt-px size-4 shrink-0 text-ink-3" />
            <div className="flex flex-col gap-1">
              <h3 className="text-ui font-medium">{work.title}</h3>
              <p className="text-ui/5 font-normal text-pretty text-muted-foreground">
                <span className="text-foreground">{work.when}.</span> {work.impact}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </DashboardPanel>
  )
}

function HistoryPanel({ history }: { history: PastIncident[] }) {
  return (
    <DashboardPanel title="What went wrong before" description="And what we changed so it does not happen again">
      <Accordion className="-mx-2 w-auto">
        {history.map((past) => (
          <AccordionItem key={past.id} value={past.id}>
            <AccordionTrigger className="items-start px-2 py-3 motion-safe:active:not-data-disabled:scale-[0.98] @md/panel:items-center">
              <HealthIcon state={past.state} className="mt-px @md/panel:mt-0" />
              <span className="sr-only">{LOOK[past.state].label}: </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5 @md/panel:flex-row @md/panel:items-center @md/panel:gap-3">
                <span className="min-w-0 @md/panel:flex-1 @md/panel:truncate">{past.title}</span>
                <span className="shrink-0 text-caption text-muted-foreground tabular-nums">
                  {past.date}, {past.lasted}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="flex max-w-2xl flex-col gap-3 ps-9 pe-4 pt-1 pb-4 text-ui/5 font-normal text-pretty">
              <p>{past.cause}</p>
              {past.change && (
                <p>
                  <span className="font-medium text-foreground">What we changed.</span> {past.change}
                </p>
              )}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </DashboardPanel>
  )
}

export { HealthIcon, HistoryPanel, IncidentCard, IncidentStart, PlannedPanel, ServiceTable }
