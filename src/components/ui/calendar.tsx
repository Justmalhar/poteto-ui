"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  DayPicker,
  getDefaultClassNames,
  labelDayButton,
  type DayButton,
  type Locale,
} from "react-day-picker"

import { Button, buttonVariants } from "@/components/ui/button"
import { ChevronLeftIcon, ChevronRightIcon, ChevronDownIcon } from "lucide-react"

const subscribeNever = () => () => {}

// A stand-in month with fixed dates, so prerendered and hydrated markup match.
const PLACEHOLDER_MONTH = new Date(2026, 0, 1)

function Calendar({
  className,
  classNames,
  showOutsideDays,
  fixedWeeks = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  locale,
  formatters,
  labels,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()
  // The visible month and the today ring come from the viewer's clock, which a
  // prerender cannot know. Until hydration, unless the caller pins `today`,
  // render an invisible month from fixed dates so the markup matches and the
  // size is reserved. fixedWeeks keeps every month at six rows.
  const hydrated = React.useSyncExternalStore(subscribeNever, () => true, () => false)
  const placeholder = !hydrated && props.today === undefined
  const clockProps = placeholder
    ? {
        today: PLACEHOLDER_MONTH,
        month: PLACEHOLDER_MONTH,
        selected: undefined,
        disabled: undefined,
        hidden: undefined,
        modifiers: undefined,
      }
    : null

  return (
    <DayPicker
      // Side by side, outside days would show the same dates (and the same range) twice.
      showOutsideDays={showOutsideDays ?? (props.numberOfMonths ?? 1) === 1}
      fixedWeeks={fixedWeeks}
      className={cn(
        "group/calendar bg-card p-3 [--cell-radius:9999px] [--cell-size:--spacing(9)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        placeholder && "invisible",
        className
      )}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString(locale?.code ?? "en-US", { month: "short" }),
        ...formatters,
      }}
      labels={{
        labelDayButton: (date, modifiers, options, dateLib) => {
          if (!dateLib || (locale?.code && locale.code !== "en-US")) {
            return labelDayButton(date, modifiers, options, dateLib)
          }
          const dateLabel = dateLib.format(date, "EEEE, MMMM d, y")
          return `${modifiers.today ? "Today, " : ""}${dateLabel}${modifiers.selected ? ", selected" : ""}`
        },
        ...labels,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-wrap gap-4",
          defaultClassNames.months
        ),
        month: cn("flex min-w-fit flex-1 flex-col gap-4", defaultClassNames.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 text-ink-3 select-none hover:text-foreground aria-disabled:opacity-50",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) p-0 text-ink-3 select-none hover:text-foreground aria-disabled:opacity-50",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-label font-medium",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative rounded-(--cell-radius) transition-[background-color] duration-[160ms] hover:bg-wash has-[:focus-visible]:shadow-focus motion-reduce:transition-none",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute inset-0 z-10 cursor-pointer opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "font-medium select-none",
          captionLayout === "label"
            ? "text-label"
            : "flex h-8 items-center gap-1 rounded-full pr-2 pl-3 text-label [&>svg]:size-3.5 [&>svg]:text-ink-3",
          defaultClassNames.caption_label
        ),
        month_grid: cn("w-full border-collapse", defaultClassNames.month_grid),
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "w-(--cell-size) flex-1 text-caption font-medium text-muted-foreground select-none",
          defaultClassNames.weekday
        ),
        week: cn("mt-1 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-caption text-muted-foreground select-none",
          defaultClassNames.week_number
        ),
        day: cn(
          "group/day relative aspect-square h-full w-full p-0 text-center select-none",
          defaultClassNames.day
        ),
        range_start: cn("rounded-s-full bg-wash last:rounded-e-full [&:has(+[data-hidden])]:rounded-e-full", defaultClassNames.range_start),
        range_middle: cn("bg-wash first:rounded-s-full last:rounded-e-full [[data-hidden]+&]:rounded-s-full [&:has(+[data-hidden])]:rounded-e-full", defaultClassNames.range_middle),
        range_end: cn("rounded-e-full bg-wash first:rounded-s-full [[data-hidden]+&]:rounded-s-full", defaultClassNames.range_end),
        today: cn(defaultClassNames.today),
        outside: cn(defaultClassNames.outside),
        disabled: cn("opacity-40", defaultClassNames.disabled),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon className={cn("size-4", className)} {...props} />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
      {...clockProps}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  locale: _locale,
  ...props
}: React.ComponentProps<typeof DayButton> & { locale?: Partial<Locale> }) {
  const defaultClassNames = getDefaultClassNames()

  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.isoDate}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-today={modifiers.today || undefined}
      className={cn(
        "relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 rounded-full border-0 text-ui leading-none font-medium tabular-nums hover:bg-wash-firm data-today:shadow-[inset_0_0_0_1px_var(--foreground)] focus-visible:z-20 data-today:focus-visible:shadow-focus data-[range-middle=true]:hover:bg-wash-on data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground aria-selected:[--ring:var(--pt-signal)] data-[selected-single=true]:hover:bg-[color-mix(in_srgb,var(--primary)_84%,var(--card))] data-[range-start=true]:hover:bg-[color-mix(in_srgb,var(--primary)_84%,var(--card))] data-[range-end=true]:hover:bg-[color-mix(in_srgb,var(--primary)_84%,var(--card))] [&>span]:text-meta [&>span]:opacity-70",
        modifiers.outside && "text-ink-64",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
