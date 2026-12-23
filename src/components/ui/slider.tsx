"use client"

import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "@/lib/utils"

type SliderStop = { value: number; label?: string }

type SliderProps = SliderPrimitive.Root.Props &
  Pick<SliderPrimitive.Thumb.Props, "getAriaLabel" | "getAriaValueText"> & {
    /** Marks values under a horizontal track, with a label where one is given. Pressing a label moves the thumb there. */
    stops?: SliderStop[]
    /** Notches a horizontal track at the value the setting starts with, so people can find their way back. */
    defaultMark?: number
    /** Shows the value above the thumb while it is dragged or moved by keyboard. */
    showValue?: boolean
    /** Writes the value for showValue, and for screen readers when getAriaValueText is not set. */
    formatValue?: (value: number, index: number) => string
  }

const plainValue = (value: number) => String(value)

// The thumb is 16px and stops at the ends of the track, so its center runs from 8px in to 8px short.
const placeOf = (value: number, min: number, max: number) => {
  const share = max === min ? 0 : Math.min(1, Math.max(0, (value - min) / (max - min)))
  return `calc(8px + (100% - 16px) * ${share})`
}

function SliderStops({ stops, min, max }: { stops: SliderStop[]; min: number; max: number }) {
  return (
    <div aria-hidden data-slot="slider-stops" className="pointer-events-none absolute inset-x-0 top-1/2 text-caption text-muted-foreground">
      {stops.map((stop) => (
        // No width of its own, so the label centers on the mark in both writing directions.
        <span
          key={stop.value}
          style={{ insetInlineStart: placeOf(stop.value, min, max) }}
          className={cn("absolute top-3 flex w-0 flex-col items-center gap-1", stop.value === min && "items-start", stop.value === max && "items-end")}
        >
          <span className={cn("h-1 w-px shrink-0 bg-ink-36")} />
          {stop.label && <span className={cn("shrink-0 whitespace-nowrap", stop.value === min && "-ms-2", stop.value === max && "-me-2")}>{stop.label}</span>}
        </span>
      ))}
    </div>
  )
}

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  getAriaLabel,
  getAriaValueText,
  stops,
  defaultMark,
  showValue = false,
  formatValue,
  ...props
}: SliderProps) {
  const current = value ?? defaultValue
  const thumbCount = Array.isArray(current) ? current.length : 1
  const vertical = props.orientation === "vertical"
  const write = formatValue ?? plainValue
  const describe =
    stops || defaultMark !== undefined || formatValue
      ? (_: string, at: number, index: number) => {
          const text = write(at, index)
          const label = stops?.find((stop) => stop.value === at)?.label
          return [text, label !== text && label, at === defaultMark && "default"].filter(Boolean).join(", ")
        }
      : undefined
  const rootClassName = "data-horizontal:w-full data-vertical:h-full"

  return (
    <SliderPrimitive.Root
      className={typeof className === "function"
        ? (state) => cn(rootClassName, className(state))
        : cn(rootClassName, className)}
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
    >
      <SliderPrimitive.Control className={cn(
          "relative flex w-full touch-none items-center py-1.5 select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col data-vertical:px-1.5 data-vertical:py-0",
          // Labels hang inside the control, so the same press that moves the thumb works on them.
          stops && !vertical && (stops.some((stop) => stop.label) ? "mb-6 before:absolute before:inset-x-0 before:top-full before:h-6" : "mb-1")
        )}>
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-track select-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
        {defaultMark !== undefined && !vertical && (
          <span
            aria-hidden
            data-slot="slider-default-mark"
            style={{ insetInlineStart: placeOf(defaultMark, min, max) }}
            className="pointer-events-none absolute top-1/2 -ms-px h-2.5 w-0.5 -translate-y-1/2 rounded-dot bg-ink-3 shadow-[0_0_0_2px_var(--card)]"
          />
        )}
        {stops && !vertical && <SliderStops stops={stops} min={min} max={max} />}
        {Array.from({ length: thumbCount }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            index={index}
            // Base UI applies these labels to the input inside each thumb.
            aria-label={
              ariaLabel && thumbCount > 1
                ? `${ariaLabel}, ${index === 0 ? "minimum" : index === thumbCount - 1 ? "maximum" : index + 1}`
                : ariaLabel
            }
            aria-labelledby={ariaLabelledBy}
            // Per thumb props: what each thumb announces, such as "12M tokens" for a step on a log scale.
            getAriaLabel={getAriaLabel}
            getAriaValueText={getAriaValueText ?? describe}
            className="group/slider-thumb relative block size-4 shrink-0 cursor-grab rounded-full bg-primary shadow-[0_0_0_2px_var(--card)] transition-[box-shadow,scale] duration-[160ms] ease-out-soft select-none after:absolute after:-inset-3 pointer-coarse:after:-inset-3.5 forced-colors:outline-1 forced-colors:has-[:focus-visible]:outline-2 motion-safe:active:scale-[0.96] has-[:focus-visible]:z-10 has-[:focus-visible]:shadow-focus data-dragging:cursor-grabbing data-disabled:pointer-events-none motion-reduce:transition-none"
          >
            {showValue && (
              <SliderPrimitive.Value
                aria-hidden
                data-slot="slider-value"
                className={cn(
                  "pointer-events-none absolute z-20 rounded-xs bg-foreground px-1.5 py-0.5 text-caption font-medium whitespace-nowrap text-background tabular-nums opacity-0 transition-opacity duration-[160ms] group-data-dragging/slider-thumb:opacity-100 group-has-[:focus-visible]/slider-thumb:opacity-100",
                  vertical ? "start-full top-1/2 ms-2.5 -translate-y-1/2" : "bottom-full left-1/2 mb-2 -translate-x-1/2"
                )}
              >
                {(_, values) => write(values[index], index)}
              </SliderPrimitive.Value>
            )}
          </SliderPrimitive.Thumb>
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
export type { SliderProps, SliderStop }
