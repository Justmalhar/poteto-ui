"use client"

import * as React from "react"
import { TriangleAlertIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ConfirmButton } from "@/components/ui/confirm-button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { AlertPreview } from "@/components/dashboard/alert-rules-preview"
import { calmer, firingsOf, isQuiet, snap, startingThreshold, type AlertMetric, type AlertRule } from "@/components/dashboard/alert-rules-model"

type AlertPerson = { id: string; name: string }

const WAITS = [0, 60, 120, 180, 360, 720]
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`
const count = (n: number) => (n === 0 ? "never" : n === 1 ? "once" : n === 2 ? "twice" : `${n} times`)

/** Minutes as people say them, such as "2 hours". */
function span(minutes: number) {
  if (minutes < 60) return plural(minutes, "minute")
  return minutes < 2880 ? plural(Math.round(minutes / 60), "hour") : plural(Math.round(minutes / 1440), "day")
}

const valueFormat = (metric: AlertMetric) => {
  const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2, ...metric.format })
  return (value: number) => number.format(value)
}

const clockIn = (timeZone: string) => {
  const format = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone })
  return (at: number) => format.format(at)
}

type AlertEditorProps = {
  rule: AlertRule
  metrics: AlertMetric[]
  people: AlertPerson[]
  timeZone: string
  noisyAt: number
  isNew?: boolean
  onSave?: (rule: AlertRule) => void
  onDelete?: () => void
  onClose: () => void
}

function AlertEditor({ rule, metrics, people, timeZone, noisyAt, isNew, onSave, onDelete, onClose }: AlertEditorProps) {
  const id = React.useId()
  const [draft, setDraft] = React.useState(rule)
  const [text, setText] = React.useState<string | null>(null)
  const metric = metrics.find((one) => one.id === draft.metric) ?? metrics[0]
  const [anchor, setAnchor] = React.useState(rule.threshold)
  const format = valueFormat(metric)
  const percent = metric.format?.style === "percent"
  const scale = percent ? 100 : 1
  const firings = React.useMemo(() => firingsOf(metric, draft), [metric, draft])
  const days = Math.round((metric.values.length * metric.stepMinutes) / 1440)
  const noisy = firings.length >= noisyAt
  const calm = noisy ? calmer(metric, draft, Math.max(1, Math.floor(noisyAt / 3))) : undefined
  const clock = clockIn(timeZone)
  const waited = draft.quiet ? firings.filter((firing) => isQuiet(clock(metric.start + firing.fired * metric.stepMinutes * 60_000), draft.quiet)).length : 0
  const longest = Math.max(0, ...firings.map((firing) => (firing.end - firing.start + 1) * metric.stepMinutes))
  const worst = firings.length ? firings.reduce((top, firing) => ((draft.direction === "above" ? firing.worst > top : firing.worst < top) ? firing.worst : top), firings[0].worst) : undefined
  const known = metric.values.filter((value) => value !== null)
  const extreme = draft.direction === "above" ? Math.max(...known) : Math.min(...known)
  const set = (change: Partial<AlertRule>) => setDraft((before) => ({ ...before, ...change }))
  const setThreshold = (threshold: number) => {
    setText(null)
    set({ threshold })
  }
  const typed = text === null || (text.trim() !== "" && Number.isFinite(Number(text)))
  const problem = !typed ? "Set a value to compare with." : !draft.notify.length ? "Pick at least one person or channel." : undefined
  const changed = isNew || JSON.stringify(draft) !== JSON.stringify(rule)
  const waits = [...new Set([...WAITS, rule.minutes])].filter((minutes) => minutes % metric.stepMinutes === 0).sort((a, b) => a - b)

  return (
    <form
      aria-label={isNew ? "New rule" : "Edit rule"}
      onSubmit={(event) => {
        event.preventDefault()
        if (problem || !changed) return
        onSave?.(draft)
        onClose()
      }}
      className="flex flex-col gap-4 rounded-md bg-card p-3.5 shadow-ring @md/panel:p-4"
    >
      <fieldset disabled={!onSave} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2 text-label font-medium">
        <legend className="sr-only">When to alert</legend>
        When
        <NativeSelect
          size="sm"
          data-first=""
          aria-label="Metric"
          className="pointer-coarse:[&_select]:h-11!"
          value={metric.id}
          onChange={(event) => {
            const next = metrics.find((one) => one.id === event.target.value)!
            const threshold = startingThreshold(next, draft.direction)
            setText(null)
            setAnchor(threshold)
            set({ metric: next.id, threshold })
          }}
        >
          {metrics.map((one) => <NativeSelectOption key={one.id} value={one.id}>{one.label}</NativeSelectOption>)}
        </NativeSelect>
        <NativeSelect size="sm" aria-label="Direction" className="pointer-coarse:[&_select]:h-11!" value={draft.direction} onChange={(event) => set({ direction: event.target.value as AlertRule["direction"] })}>
          <NativeSelectOption value="above">goes above</NativeSelectOption>
          <NativeSelectOption value="below">falls below</NativeSelectOption>
        </NativeSelect>
        <span className="flex items-center gap-1.5">
          {metric.format?.style === "currency" && "$"}
          <Input
            aria-label="Threshold value"
            inputMode="decimal"
            aria-invalid={!typed || undefined}
            value={text ?? String(snap(draft.threshold * scale, 0.0001))}
            onChange={(event) => {
              setText(event.target.value)
              const next = Number(event.target.value)
              if (event.target.value.trim() && Number.isFinite(next)) set({ threshold: next / scale })
            }}
            onBlur={() => typed && setText(null)}
            className="h-7 w-16 px-2.5 text-right tabular-nums md:text-ui pointer-coarse:h-11"
          />
          {percent ? "%" : metric.unit?.trim()}
        </span>
        <NativeSelect size="sm" aria-label="For how long" className="pointer-coarse:[&_select]:h-11!" value={draft.minutes} onChange={(event) => set({ minutes: Number(event.target.value) })}>
          {waits.map((minutes) => <NativeSelectOption key={minutes} value={minutes}>{minutes ? `for ${span(minutes)}` : "even once"}</NativeSelectOption>)}
        </NativeSelect>
      </fieldset>

      <div>
        <div role="status">
          <p className="text-title font-medium text-pretty tabular-nums">
            Would have fired {count(firings.length)} in the last {days} days
          </p>
          <p className="mt-0.5 text-caption text-pretty text-muted-foreground tabular-nums">
            {firings.length ? `Longest ${span(longest)}, ${draft.direction === "above" ? "highest" : "lowest"} ${format(worst!)}.` : known.length ? `The ${draft.direction === "above" ? "highest" : "lowest"} it got was ${format(extreme)}.` : "Nothing was measured yet."}
            {waited > 0 && ` ${waited} of ${firings.length} came in quiet hours and would have waited until ${draft.quiet!.to}.`}
          </p>
        </div>
        {noisy && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-sm bg-[color-mix(in_srgb,var(--pt-warn)_12%,var(--card))] py-2 pr-2 pl-3">
            <p className="flex min-w-0 flex-1 basis-56 items-start gap-2 text-ui font-normal text-pretty">
              <TriangleAlertIcon aria-hidden className="mt-px size-4 shrink-0 text-warn" />
              {`That is often enough to be ignored.${calm ? ` At ${format(calm.threshold)} it would have fired ${count(calm.count)}.` : " Try a longer wait."}`}
            </p>
            {calm && onSave && <Button type="button" size="sm" variant="outline" className="shadow-none" onClick={() => setThreshold(calm.threshold)}>Use {format(calm.threshold)}</Button>}
          </div>
        )}
        <div className="mt-3">
          <AlertPreview metric={metric} rule={draft} anchor={anchor} firings={firings} timeZone={timeZone} format={format} onThresholdChange={onSave && setThreshold} />
        </div>
      </div>

      <fieldset disabled={!onSave} className="grid min-w-0 gap-x-4 gap-y-2 border-t border-border pt-3.5 @md/panel:grid-cols-[6rem_minmax(0,1fr)]">
        <span id={`${id}-who`} className="text-ui font-medium text-muted-foreground @md/panel:leading-7">Tell</span>
        <ToggleGroup multiple spacing={1} variant="outline" size="sm" aria-labelledby={`${id}-who`} className="flex-wrap" value={draft.notify} onValueChange={(notify) => set({ notify: notify as string[] })}>
          {people.map((person) => <ToggleGroupItem key={person.id} value={person.id} className="data-pressed:bg-primary data-pressed:text-primary-foreground data-pressed:hover:bg-primary">{person.name}</ToggleGroupItem>)}
        </ToggleGroup>
        <label htmlFor={`${id}-quiet`} className="text-ui font-medium text-muted-foreground @md/panel:leading-7">Quiet hours</label>
        <div className="flex min-h-7 flex-wrap items-center gap-2 text-ui font-normal">
          <Switch id={`${id}-quiet`} size="sm" checked={!!draft.quiet} onCheckedChange={(on) => set({ quiet: on ? (rule.quiet ?? { from: "22:00", to: "08:00" }) : undefined })} />
          {draft.quiet ? (
            <>
              {(["from", "to"] as const).map((edge) => (
                <React.Fragment key={edge}>
                  <Input type="time" aria-label={edge === "from" ? "Quiet from" : "Quiet until"} value={draft.quiet![edge]} onChange={(event) => event.target.value && set({ quiet: { ...draft.quiet!, [edge]: event.target.value } })} className="h-7 w-auto px-2.5 tabular-nums md:text-ui pointer-coarse:h-11 dark:scheme-dark" />
                  {edge === "from" && "to"}
                </React.Fragment>
              ))}
            </>
          ) : (
            <span className="text-muted-foreground">Off, so it can wake people at night</span>
          )}
        </div>
      </fieldset>

      {onSave && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {problem && <p role="alert" className="mr-auto text-ui font-normal text-destructive-ink">{problem}</p>}
          {onDelete && !isNew && !problem && <ConfirmButton type="button" size="sm" variant="ghost" className="mr-auto -ml-3" labels={{ confirm: "Delete this rule" }} onConfirm={onDelete}>Delete</ConfirmButton>}
          <Button type="button" size="sm" variant="ghost" onClick={onClose}>{changed ? "Cancel" : "Close"}</Button>
          <Button type="submit" size="sm" disabled={!!problem || !changed} className={cn(!changed && "hidden")}>{isNew ? "Add rule" : "Save"}</Button>
        </div>
      )}
    </form>
  )
}

export { AlertEditor, clockIn, count, plural, span, valueFormat }
export type { AlertPerson }
