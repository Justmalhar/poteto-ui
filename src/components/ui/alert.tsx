import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const alertVariants = cva(
  "group/alert relative grid w-full grid-cols-[minmax(0,1fr)] gap-y-0.5 rounded-lg px-4 py-3 text-start text-ui text-card-foreground has-[>[data-slot=alert-action]]:grid-cols-[minmax(0,1fr)_auto] has-[>svg]:grid-cols-[auto_minmax(0,1fr)] has-[>svg]:gap-x-2.5 has-[>svg]:has-[>[data-slot=alert-action]]:grid-cols-[auto_minmax(0,1fr)_auto] *:[svg]:row-span-2 *:[svg]:translate-y-px *:[svg]:text-ink-3 *:[svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-card shadow-ring [--alert-slab:var(--card)]",
        destructive: "bg-(--alert-slab) [--alert-slab:color-mix(in_srgb,var(--destructive)_8%,var(--card))] *:[svg]:text-destructive",
        warn: "bg-(--alert-slab) [--alert-slab:color-mix(in_srgb,var(--pt-warn)_12%,var(--card))] *:[svg]:text-warn",
        ok: "bg-(--alert-slab) [--alert-slab:color-mix(in_srgb,var(--pt-ok)_8%,var(--card))] *:[svg]:text-ok",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "min-w-0 wrap-break-word text-label font-medium group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "min-w-0 wrap-break-word text-ui text-pretty text-ink-64 group-has-[>svg]/alert:col-start-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className
      )}
      {...props}
    />
  )
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      // Buttons in here mix their wash into the tinted alert, not into the page card.
      className={cn("[--card:var(--alert-slab)] col-start-2 row-span-2 row-start-1 ms-2 flex items-center gap-1.5 self-center justify-self-end group-has-[>svg]/alert:col-start-3", className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
