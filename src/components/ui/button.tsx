import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Loader2Icon } from "lucide-react"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap outline-none select-none transition-[background-color,color,box-shadow,scale] duration-[160ms] ease-out-soft motion-safe:active:not-aria-[haspopup]:not-disabled:not-aria-disabled:scale-[0.96] motion-reduce:transition-colors focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-50 data-loading:disabled:opacity-100 aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:h-[max(100%,2.75rem)] pointer-coarse:after:w-full pointer-coarse:only:after:min-w-11 pointer-coarse:after:-translate-1/2",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [--ring:var(--pt-signal)] hover:bg-[color-mix(in_srgb,var(--primary)_84%,var(--card))]",
        secondary: "bg-wash text-foreground hover:bg-wash-firm aria-expanded:bg-wash-on",
        outline: "bg-card text-foreground shadow-ring hover:bg-wash aria-expanded:bg-wash",
        ghost: "text-foreground hover:bg-wash aria-expanded:bg-wash",
        destructive:
          "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] text-destructive-ink hover:bg-[color-mix(in_srgb,var(--destructive)_16%,var(--card))]",
        link: "rounded-sm text-foreground underline-offset-4 hover:underline motion-safe:active:scale-100",
      },
      size: {
        default: "h-9 gap-1.5 px-4 text-label has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-6 gap-1 px-2.5 text-caption [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 px-3 text-ui has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-[42px] gap-2 px-5 text-label",
        icon: "size-9",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-[42px] [&_svg:not([class*='size-'])]:size-[18px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    loading?: boolean
  }

function Button({ className, variant = "default", size = "default", loading = false, disabled, children, ...props }: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      className={typeof className === "function"
        ? (state) => cn(buttonVariants({ variant, size }), className(state))
        : cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {loading ? (
        <>
          <span className="contents text-transparent forced-color-adjust-none [&_*]:opacity-0">{children}</span>
          <Loader2Icon aria-hidden className="absolute motion-safe:animate-spin" />
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
