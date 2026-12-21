"use client"

import { Radio as RadioPrimitive } from "@base-ui/react/radio"
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group"
import { cn } from "@/lib/utils"

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return <RadioGroupPrimitive data-slot="radio-group" className={cn("grid w-full gap-3", className)} {...props} />
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-[18px] shrink-0 items-center justify-center rounded-full bg-track before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)] before:transition-opacity before:duration-[160ms] data-checked:before:opacity-0 aria-invalid:before:opacity-0 outline-none transition-[background-color,box-shadow,scale] duration-[160ms] ease-out-soft after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:inset-[50%_auto_auto_50%] pointer-coarse:after:size-11 pointer-coarse:after:-translate-1/2 hover:bg-wash-on motion-safe:active:not-data-disabled:scale-[0.96] focus-visible:shadow-focus group-has-[:focus-visible]/field-label:shadow-none data-checked:bg-primary aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-2 rounded-full bg-primary-foreground transition-[scale] duration-[220ms] ease-pop data-ending-style:scale-0 data-ending-style:duration-[160ms] data-starting-style:scale-0 motion-reduce:transition-none"
      />
    </RadioPrimitive.Root>
  )
}

export { RadioGroup, RadioGroupItem }
