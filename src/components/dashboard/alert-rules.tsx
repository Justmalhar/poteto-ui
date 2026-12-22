"use client"

import * as React from "react"
import { BellIcon, BellOffIcon, BellRingIcon, ChevronDownIcon, CircleSlashIcon, PlusIcon, TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Switch } from "@/components/ui/switch"
import { AlertEditor, clockIn, count, span, valueFormat, type AlertPerson } from "@/components/dashboard/alert-rules-editor"
import { firingsOf, type AlertFiring, type AlertMetric, type AlertRule } from "@/components/dashboard/alert-rules-model"
import { DashboardPanel, type DashboardPanelProps } from "@/components/dashboard/dashboard-panel"

type AlertSnooze = "1h" | "4h" | "tomorrow"

type AlertRulesProps = Omit<DashboardPanelProps, "title" | "children"> & {
  title?: React.ReactNode
  rules: AlertRule[]
  /** The real series. The chart, the count and the firing state all read it. */
  metrics: AlertMetric[]
  people: AlertPerson[]
  /** IANA time zone for the axis, the start times and the quiet hours. */
  timeZone: string
  /** Rules that go off this often in the series are pointed out as noisy. */
  noisyAt?: number
  /** Called for a changed rule and for a new one. */
  onSave?: (rule: AlertRule) => void
  /** Adds New rule. The rule it returns is what the editor starts from, with a fresh id. */
  createRule?: () => AlertRule
  onDelete?: (id: string) => void
  onEnabledChange?: (id: string, enabled: boolean) => void
  /** Null ends the snooze. */
  onSnooze?: (id: string, length: AlertSnooze | null) => void
  /** Id of the rule that is open at the start. */
  defaultOpen?: string
}

type RuleStatus = "firing" | "nodata" | "noisy" | "armed" | "snoozed" | "off"
type Read = { rule: AlertRule; metric: AlertMetric; firings: AlertFiring[]; status: RuleStatus; silent: number }

const ORDER: RuleStatus[] = ["firing", "nodata", "noisy", "armed", "snoozed", "off"]
const ICON = { firing: BellRingIcon, nodata: CircleSlashIcon, noisy: TriangleAlertIcon, armed: BellIcon, snoozed: BellOffIcon, off: BellOffIcon }
const SNOOZES: { value: AlertSnooze; label: string }[] = [
  { value: "1h", label: "For 1 hour" },
  { value: "4h", label: "For 4 hours" },
  { value: "tomorrow", label: "Until tomorrow morning" },
]

const list = (words: string[]) => (words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`)

/** Says a rule in one sentence, such as "When spend goes above $45 an hour for 2 hours, tell Ines". */
function describeRule(rule: AlertRule, metric: AlertMetric, people: AlertPerson[]) {
  const names = rule.notify.map((id) => people.find((person) => person.id === id)?.name ?? id)
  return `When ${metric.subject} ${rule.direction === "above" ? "goes above" : "falls below"} ${valueFormat(metric)(rule.threshold)}${metric.unit ?? ""}${rule.minutes ? ` for ${span(rule.minutes)}` : ""}, tell ${list(names) || "nobody"}`
}

function read(rule: AlertRule, metric: AlertMetric, noisyAt: number): Read {
  const firings = firingsOf(metric, rule)
  const last = metric.values.length - 1
  let silent = 0
  while (silent <= last && metric.values[last - silent] === null) silent++
  const status = rule.enabled === false ? "off" : rule.snoozedUntil ? "snoozed" : silent ? "nodata" : firings.at(-1)?.end === last ? "firing" : firings.length >= noisyAt ? "noisy" : "armed"
  return { rule, metric, firings, status, silent }
}

function statusLine({ rule, metric, firings, status, silent }: Read, timeZone: string) {
  const days = Math.round((metric.values.length * metric.stepMinutes) / 1440)
  const past = firings.length ? `Fired ${count(firings.length)} in ${days} days` : `Quiet for ${days} days`
  if (status === "off") return ["Off", firings.length ? `Would have fired ${count(firings.length)} in ${days} days` : `Would not have fired in ${days} days`]
  if (status === "snoozed") return [`Snoozed until ${rule.snoozedUntil}`, past]
  if (status === "nodata") return [`No data for ${span(silent * metric.stepMinutes)}`, "It cannot fire until data comes back"]
  if (status === "noisy") return ["Noisy", past]
  if (status === "armed") return ["", past]
  const clock = clockIn(timeZone)
  const at = (index: number) => metric.start + index * metric.stepMinutes * 60_000
  const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone })
  const since = at(firings.at(-1)!.fired)
  const now = at(metric.values.length - 1)
  return [`Firing since ${day.format(since) === day.format(now) ? "" : `${day.format(since)}, `}${clock(since)}`, `Now ${valueFormat(metric)(metric.values.at(-1)!)}${metric.unit ?? ""}`]
}

function AlertRules({
  title = "Alert rules",
  rules,
  metrics,
  people,
  timeZone,
  noisyAt = 10,
  onSave,
  createRule,
  onDelete,
  onEnabledChange,
  onSnooze,
  defaultOpen,
  state,
  action,
  ...props
}: AlertRulesProps) {
  const [openId, setOpenId] = React.useState<string | null>(defaultOpen ?? null)
  const [fresh, setFresh] = React.useState<AlertRule | null>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const adder = React.useRef<HTMLButtonElement>(null)
  const reads = React.useMemo(
    () =>
      rules
        .flatMap((rule) => {
          const metric = metrics.find((one) => one.id === rule.metric)
          return metric ? [read(rule, metric, noisyAt)] : []
        })
        .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)),
    [rules, metrics, noisyAt]
  )
  const firing = reads.filter((one) => one.status === "firing").length
  const editor = { metrics, people, timeZone, noisyAt }
  // Deleting or snoozing takes the pressed button away, so focus waits on the list.
  const keepFocus = () => root.current?.focus({ preventScroll: true })

  React.useEffect(() => {
    if (fresh) root.current?.querySelector<HTMLElement>("[data-fresh] select")?.focus()
  }, [fresh])

  const add = createRule && onSave && (
    <Button
      ref={adder}
      size="sm"
      variant="secondary"
      disabled={!!fresh}
      onClick={() => {
        setOpenId(null)
        setFresh(createRule())
      }}
    >
      <PlusIcon aria-hidden data-icon="inline-start" />
      New rule
    </Button>
  )
  const empty = !rules.length && !fresh

  return (
    <DashboardPanel
      title={title}
      description={firing ? `${firing} firing now` : "Nothing is firing"}
      action={action ?? (empty ? undefined : add)}
      state={state ?? (empty ? { type: "empty", title: "Nobody gets woken up yet", description: "Add a rule and see how often it would have fired in the last 30 days before you turn it on.", action: add } : undefined)}
      {...props}
    >
      <div ref={root} tabIndex={-1} className="flex min-w-0 flex-col gap-1.5 outline-none">
        {fresh && (
          <div data-fresh="" className="mb-1.5">
            <AlertEditor
              key={fresh.id}
              {...editor}
              isNew
              rule={fresh}
              onSave={onSave}
              onClose={() => {
                setFresh(null)
                keepFocus()
              }}
            />
          </div>
        )}
        <ul className="flex flex-col gap-1.5">
          {reads.map((one) => (
            <RuleRow
              key={one.rule.id}
              read={one}
              editor={editor}
              open={openId === one.rule.id}
              onOpenChange={(open) => setOpenId(open ? one.rule.id : null)}
              onSave={onSave}
              onDelete={onDelete && (() => { keepFocus(); onDelete(one.rule.id) })}
              onEnabledChange={onEnabledChange}
              onSnooze={onSnooze && ((length) => { keepFocus(); onSnooze(one.rule.id, length) })}
            />
          ))}
        </ul>
      </div>
    </DashboardPanel>
  )
}

type RuleRowProps = Pick<AlertRulesProps, "onSave" | "onEnabledChange"> & {
  read: Read
  editor: Pick<AlertRulesProps, "metrics" | "people" | "timeZone"> & { noisyAt: number }
  open: boolean
  onOpenChange: (open: boolean) => void
  onDelete?: () => void
  onSnooze?: (length: AlertSnooze | null) => void
}

function RuleRow({ read: one, editor, open, onOpenChange, onSave, onDelete, onEnabledChange, onSnooze }: RuleRowProps) {
  const { rule, metric, status } = one
  const trigger = React.useRef<HTMLButtonElement>(null)
  const panel = React.useId()
  const Icon = ICON[status]
  const [state, facts] = statusLine(one, editor.timeZone)
  const sentence = describeRule(rule, metric, editor.people)
  return (
    <li className={cn("min-w-0 rounded-lg [contain-intrinsic-size:auto_3.75rem] not-has-[form]:[content-visibility:auto]", status === "firing" ? "bg-[color-mix(in_srgb,var(--destructive)_8%,var(--card))]" : "bg-wash-faint")}>
      <div className="flex flex-wrap items-center gap-x-3 pr-3 @md/panel:flex-nowrap">
        <button
          ref={trigger}
          type="button"
          aria-expanded={open}
          aria-controls={open ? panel : undefined}
          onClick={() => onOpenChange(!open)}
          className="group/rule flex min-w-0 flex-1 items-start gap-2.5 rounded-lg py-2.5 pl-3 text-left outline-none focus-visible:shadow-focus"
        >
          <Icon aria-hidden className={cn("mt-px size-4 shrink-0 text-ink-3", status === "firing" && "text-destructive", (status === "noisy" || status === "nodata") && "text-warn")} />
          <span className="min-w-0 flex-1">
            <span className={cn("block text-label font-medium text-pretty wrap-break-word", status === "off" && "text-ink-3")}>{sentence}</span>
            <span className="mt-0.5 block text-caption text-pretty text-ink-3 tabular-nums">
              {state && <span className="font-medium text-foreground">{state}. </span>}
              {facts}
            </span>
          </span>
          <ChevronDownIcon aria-hidden className="size-4 self-center shrink-0 text-ink-3 transition-[rotate,color] duration-[220ms] ease-out-soft group-hover/rule:text-foreground group-aria-expanded/rule:rotate-180 motion-reduce:transition-none" />
        </button>
        <span className="order-last basis-full pb-2.5 pl-9.5 empty:hidden @md/panel:order-none @md/panel:basis-auto @md/panel:p-0">
          {onSnooze && status === "firing" && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button size="sm" variant="outline" className="shadow-none" />}>Snooze</DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {SNOOZES.map((option) => <DropdownMenuItem key={option.value} onClick={() => onSnooze(option.value)}>{option.label}</DropdownMenuItem>)}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {onSnooze && status === "snoozed" && <Button size="sm" variant="outline" className="shadow-none" onClick={() => onSnooze(null)}>End snooze</Button>}
        </span>
        {onEnabledChange && <Switch size="sm" aria-label={sentence} checked={status !== "off"} onCheckedChange={(on) => onEnabledChange(rule.id, on)} />}
      </div>
      <Collapsible open={open}>
        <CollapsibleContent id={panel}>
          <div className="p-1.5 pt-0">
            <AlertEditor
              {...editor}
              rule={rule}
              onSave={onSave}
              onDelete={onDelete}
              onClose={() => {
                trigger.current?.focus({ preventScroll: true })
                onOpenChange(false)
              }}
            />
          </div>
        </CollapsibleContent>
      </Collapsible>
    </li>
  )
}

export { AlertRules, describeRule }
export type { AlertMetric, AlertPerson, AlertRule, AlertRulesProps, AlertSnooze }
