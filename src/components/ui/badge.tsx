import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "group/badge inline-flex before:size-1.5 before:shrink-0 before:rounded-full before:hidden h-[22px] w-fit max-w-full shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full px-2 text-meta font-medium whitespace-nowrap outline-none transition-[background-color,color,box-shadow,scale] duration-[160ms] ease-out-soft focus-visible:shadow-focus motion-reduce:transition-none motion-safe:[&:is(a,button):not(:disabled):not([aria-disabled=true])]:active:scale-[0.96] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:shadow-[inset_0_0_0_1px_var(--destructive)] [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground [--ring:var(--pt-signal)] [&:is(a)]:hover:bg-ink-76",
        ink: "bg-primary text-primary-foreground [--ring:var(--pt-signal)] [&:is(a)]:hover:bg-ink-76",
        secondary: "bg-wash text-foreground [&:is(a)]:hover:bg-wash-firm",
        wash: "bg-wash text-foreground [&:is(a)]:hover:bg-wash-firm",
        outline: "bg-card text-foreground shadow-ring [&:is(a)]:hover:bg-wash",
        ghost: "text-muted-foreground [&:is(a)]:hover:bg-wash [&:is(a)]:hover:text-foreground",
        link: "text-foreground underline-offset-4 [&:is(a)]:hover:underline",
        ok: "bg-[color-mix(in_srgb,var(--pt-ok)_12%,var(--card))] text-foreground before:block before:bg-ok",
        warn: "bg-[color-mix(in_srgb,var(--pt-warn)_14%,var(--card))] text-foreground before:block before:bg-warn",
        destructive: "bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] text-foreground before:block before:bg-destructive",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  })
}

export { Badge, badgeVariants }
