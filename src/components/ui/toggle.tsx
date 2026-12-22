"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const toggleVariants = cva(
  "group/toggle relative inline-flex items-center justify-center gap-1.5 rounded-full font-medium whitespace-nowrap text-ink-64 outline-none select-none transition-[background-color,color,box-shadow,scale] duration-[160ms] ease-out-soft hover:text-foreground motion-safe:active:not-disabled:not-aria-disabled:scale-[0.96] focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50 aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] data-pressed:text-foreground motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:h-11 pointer-coarse:after:w-full pointer-coarse:only:after:min-w-11 pointer-coarse:after:-translate-1/2",
  {
    variants: {
      variant: {
        default: "bg-transparent hover:bg-wash data-pressed:bg-wash-on",
        outline: "bg-transparent shadow-ring hover:bg-wash data-pressed:bg-wash data-pressed:shadow-[0_0_0_1px_var(--ring)] data-pressed:focus-visible:shadow-focus",
      },
      size: {
        default: "h-8 min-w-8 px-3 text-ui has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        sm: "h-7 min-w-7 px-2.5 text-ui has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-4 text-label has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return <TogglePrimitive data-slot="toggle" className={(state) => cn(toggleVariants({ variant, size }), typeof className === "function" ? className(state) : className)} {...props} />
}

export { Toggle, toggleVariants }
