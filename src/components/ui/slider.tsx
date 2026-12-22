import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { cn } from "@/lib/utils"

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
  ...props
}: SliderPrimitive.Root.Props & Pick<SliderPrimitive.Thumb.Props, "getAriaLabel" | "getAriaValueText">) {
  const current = value ?? defaultValue
  const thumbCount = Array.isArray(current) ? current.length : 1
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
      <SliderPrimitive.Control className="relative flex w-full touch-none items-center py-1.5 select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col data-vertical:px-1.5 data-vertical:py-0">
        <SliderPrimitive.Track
          data-slot="slider-track"
          className="relative grow overflow-hidden rounded-full bg-track select-none data-horizontal:h-1 data-horizontal:w-full data-vertical:h-full data-vertical:w-1"
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            className="bg-primary select-none data-horizontal:h-full data-vertical:w-full"
          />
        </SliderPrimitive.Track>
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
            getAriaValueText={getAriaValueText}
            className="relative block size-4 shrink-0 cursor-grab rounded-full bg-primary shadow-[0_0_0_2px_var(--card)] transition-[box-shadow,scale] duration-[160ms] ease-out-soft select-none after:absolute after:-inset-3 pointer-coarse:after:-inset-3.5 forced-colors:outline-1 forced-colors:has-[:focus-visible]:outline-2 motion-safe:active:scale-[0.96] has-[:focus-visible]:z-10 has-[:focus-visible]:shadow-focus data-dragging:cursor-grabbing data-disabled:pointer-events-none motion-reduce:transition-none"
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
