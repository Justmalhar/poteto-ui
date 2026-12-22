"use client"

import * as React from "react"
import { CalendarIcon } from "lucide-react"
import type { DateRange as DayPickerRange } from "react-day-picker"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Switch } from "@/components/ui/switch"

type DateRange = { from: Date; to: Date }
type DateRangePickerValue = DateRange & { compare?: boolean }
type DateRangePreset = { id: string; label: string; range: (today: Date) => DateRange }

const DAY = 86_400_000
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d))
const startOfDay = (d: Date) => utc(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY)
const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime()
const lengthInDays = (r: DateRange) => Math.round((startOfDay(r.to).getTime() - startOfDay(r.from).getTime()) / DAY) + 1

const DATE_RANGE_PRESETS: DateRangePreset[] = [
  { id: "today", label: "Today", range: (t) => ({ from: t, to: t }) },
  { id: "7d", label: "Last 7 days", range: (t) => ({ from: addDays(t, -6), to: t }) },
  { id: "30d", label: "Last 30 days", range: (t) => ({ from: addDays(t, -29), to: t }) },
  { id: "month", label: "This month", range: (t) => ({ from: utc(t.getUTCFullYear(), t.getUTCMonth(), 1), to: t }) },
  {
    id: "quarter",
    label: "Last quarter",
    range: (t) => {
      const q = Math.floor(t.getUTCMonth() / 3) * 3
      return { from: utc(t.getUTCFullYear(), q - 3, 1), to: utc(t.getUTCFullYear(), q, 0) }
    },
  },
]

/** The period of the same length that ends the day before `range` starts. */
function getPreviousPeriod(range: DateRange): DateRange {
  const to = addDays(startOfDay(range.from), -1)
  return { from: addDays(to, 1 - lengthInDays(range)), to }
}

const dayMonth = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
const full = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })

/** "Dec 14 to Dec 20, 2026" in en-US and UTC, so server and client agree in any locale. */
function formatDateRange(range: DateRange) {
  if (sameDay(range.from, range.to)) return full.format(range.from)
  const sameYear = range.from.getUTCFullYear() === range.to.getUTCFullYear()
  return `${sameYear ? dayMonth.format(range.from) : full.format(range.from)} to ${full.format(range.to)}`
}

type DateRangePickerProps = Omit<React.ComponentProps<typeof Button>, "value" | "defaultValue" | "children"> & {
  value?: DateRangePickerValue | null
  defaultValue?: DateRangePickerValue
  /** Called on Apply with the new range and whether the comparison is on. */
  onValueChange?: (value: DateRangePickerValue) => void
  /** The day presets count back from, and the last day that can be picked. Pass it so prerender never reads the clock. */
  today?: Date
  presets?: DateRangePreset[] | false
  /** Shows the "Compare to previous period" switch, and the comparison range under the trigger when it is on. */
  showCompare?: boolean
  /** Months side by side. Defaults to two on wide screens and one on phones. */
  numberOfMonths?: number
  placeholder?: string
  align?: React.ComponentProps<typeof PopoverContent>["align"]
}

function DateRangePicker({
  value: valueProp,
  defaultValue,
  onValueChange,
  today: todayProp,
  presets = DATE_RANGE_PRESETS,
  showCompare = true,
  numberOfMonths,
  placeholder = "Pick a date range",
  align = "start",
  className,
  ...props
}: DateRangePickerProps) {
  const [inner, setInner] = React.useState<DateRangePickerValue | null>(defaultValue ?? null)
  const value = valueProp === undefined ? inner : valueProp
  const [open, setOpen] = React.useState(false)
  const previous = value?.compare ? getPreviousPeriod(value) : null

  const commit = (next: DateRangePickerValue) => {
    if (valueProp === undefined) setInner(next)
    onValueChange?.(next)
    setOpen(false)
  }

  return (
    <div data-slot="date-range-picker" className="inline-flex max-w-full flex-col items-start gap-1">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              data-placeholder={value ? undefined : ""}
              className={cn("max-w-full justify-start tabular-nums data-placeholder:text-muted-foreground", className)}
              {...props}
            />
          }
        >
          <CalendarIcon aria-hidden data-icon="inline-start" className="text-ink-3" />
          <span className="truncate">{value ? formatDateRange(value) : placeholder}</span>
        </PopoverTrigger>
        <PopoverContent align={align} className="max-h-(--available-height) w-auto max-w-(--available-width) gap-0 overflow-x-hidden overflow-y-auto p-0">
          {open && (
            <DateRangePanel
              value={value}
              todayProp={todayProp}
              presets={presets}
              showCompare={showCompare}
              numberOfMonths={numberOfMonths}
              onApply={commit}
              onCancel={() => setOpen(false)}
            />
          )}
        </PopoverContent>
      </Popover>
      {previous && (
        <span className="px-3 text-caption text-muted-foreground tabular-nums">Compared with {formatDateRange(previous)}</span>
      )}
    </div>
  )
}

function DateRangePanel({
  value,
  todayProp,
  presets,
  showCompare,
  numberOfMonths,
  onApply,
  onCancel,
}: {
  value: DateRangePickerValue | null
  todayProp?: Date
  presets: DateRangePreset[] | false
  showCompare: boolean
  numberOfMonths?: number
  onApply: (value: DateRangePickerValue) => void
  onCancel: () => void
}) {
  // Mounted only while open, after hydration, so reading the clock here never reaches the prerender.
  const [clock] = React.useState(() => todayProp ?? new Date())
  const today = startOfDay(todayProp ?? clock)
  const [draft, setDraft] = React.useState<DayPickerRange | undefined>(value ?? undefined)
  const [compare, setCompare] = React.useState(!!value?.compare)
  const mobile = useIsMobile()
  const months = numberOfMonths ?? (mobile ? 1 : 2)
  // With several months, end the view on the range's last month so the right side is never all future.
  const firstMonthFor = (d: Date) => (months > 1 ? utc(d.getUTCFullYear(), d.getUTCMonth() - months + 1, 1) : startOfDay(d))
  const [month, setMonth] = React.useState(() => firstMonthFor(value?.to ?? today))
  const complete = draft?.from ? { from: startOfDay(draft.from), to: startOfDay(draft.to ?? draft.from) } : null
  const compareId = React.useId()
  const comparisonId = React.useId()

  const pick = (preset: DateRangePreset) => {
    const range = preset.range(today)
    setDraft(range)
    setMonth(firstMonthFor(range.to))
  }

  return (
    <div className="flex max-w-full flex-col">
      <div className={cn("flex max-w-full", mobile ? "flex-col" : "flex-row")}>
        {presets && presets.length > 0 && (
          <ul
            aria-label="Presets"
            className={cn(
              "flex shrink-0 gap-1 p-2",
              mobile ? "overflow-x-auto scroll-px-2 shadow-[inset_0_-1px_0_var(--border)]" : "w-40 flex-col shadow-[inset_-1px_0_0_var(--border)]",
            )}
          >
            {presets.map((preset) => {
              const r = preset.range(today)
              const on = !!complete && sameDay(complete.from, r.from) && sameDay(complete.to, r.to)
              return (
                <li key={preset.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(preset)}
                    className={cn(
                      "press flex h-8 w-full items-center rounded-full pointer-coarse:h-11 px-3 text-ui font-medium whitespace-nowrap text-muted-foreground outline-none transition-colors duration-[160ms] hover:bg-wash hover:text-foreground focus-visible:shadow-focus motion-reduce:transition-none",
                      on && "bg-wash-on text-foreground hover:bg-wash-on",
                    )}
                  >
                    {preset.label}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <div className={cn("flex justify-center", mobile ? "p-2" : "p-3")}>
          <Calendar
            mode="range"
            timeZone="UTC"
            today={today}
            selected={draft}
            onSelect={setDraft}
            month={month}
            onMonthChange={setMonth}
            numberOfMonths={months}
            endMonth={today}
            disabled={{ after: today }}
            className={mobile ? "p-2 [--cell-size:--spacing(8)]" : undefined}
            classNames={{ months: "relative flex flex-wrap gap-x-6 gap-y-4" }}
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 p-3 shadow-[inset_0_1px_0_var(--border)]">
        {showCompare ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <Switch
              id={compareId}
              size="sm"
              checked={compare}
              onCheckedChange={setCompare}
              aria-describedby={compare && complete ? comparisonId : undefined}
            />
            <div className="min-w-0">
              <label htmlFor={compareId} className="text-ui font-medium">
                Compare to previous period
              </label>
              {compare && complete && (
                <span id={comparisonId} className="block truncate text-caption text-muted-foreground tabular-nums">
                  {formatDateRange(getPreviousPeriod(complete))}
                </span>
              )}
            </div>
          </div>
        ) : (
          <span className="truncate text-caption text-muted-foreground tabular-nums">
            {complete ? `${lengthInDays(complete)} ${lengthInDays(complete) === 1 ? "day" : "days"}` : "Pick a start and end day"}
          </span>
        )}
        <div className="ms-auto flex shrink-0 items-center gap-1.5">
          <Button variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="sm" disabled={!complete} onClick={() => complete && onApply({ ...complete, compare: showCompare && compare })}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  )
}

export { DateRangePicker, DATE_RANGE_PRESETS, formatDateRange, getPreviousPeriod }
export type { DateRange, DateRangePickerProps, DateRangePickerValue, DateRangePreset }
