"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "@/lib/utils"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={(state) => cn(
        "peer relative flex size-[18px] shrink-0 items-center justify-center rounded-xs bg-track text-primary-foreground outline-none transition-[background-color,box-shadow,scale] duration-[160ms] ease-out-soft before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--foreground)_18%,transparent)] before:transition-opacity before:duration-[160ms] motion-reduce:before:transition-none after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:inset-[50%_auto_auto_50%] pointer-coarse:after:size-11 pointer-coarse:after:-translate-1/2 data-unchecked:hover:bg-wash-on data-checked:before:opacity-0 data-indeterminate:before:opacity-0 aria-invalid:before:opacity-0 motion-safe:active:not-data-disabled:scale-[0.96] focus-visible:shadow-focus forced-colors:outline-1 forced-colors:focus-visible:outline-2 group-has-[>[data-slot=field]]/field-label:focus-visible:shadow-none data-checked:bg-primary data-indeterminate:bg-primary aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] data-disabled:cursor-not-allowed data-disabled:opacity-50 group-has-disabled/field:opacity-50 motion-reduce:transition-none",
        typeof className === "function" ? className(state) : className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        keepMounted
        data-slot="checkbox-indicator"
        className="group/indicator grid place-content-center"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-3.5"
        >
          <path
            d="M3.5 8.5 6.5 11.5 12.5 4.5"
            pathLength={1}
            className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-[160ms] ease-out-soft group-data-checked/indicator:[stroke-dashoffset:0] group-data-checked/indicator:duration-[220ms] group-data-indeterminate/indicator:hidden motion-reduce:transition-none"
          />
          <path d="M4 8h8" className="hidden group-data-indeterminate/indicator:block" />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
