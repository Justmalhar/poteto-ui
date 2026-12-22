import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

function BubbleGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-group"
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    />
  )
}

const bubbleVariants = cva(
  "group/bubble relative flex w-fit max-w-[80%] min-w-0 flex-col gap-1 group-data-[align=end]/message:self-end data-[align=end]:self-end data-[variant=ghost]:max-w-full",
  {
    variants: {
      variant: {
        default:
          "*:data-[slot=bubble-content]:bg-primary *:data-[slot=bubble-content]:text-primary-foreground *:data-[slot=bubble-content]:[--ring:var(--pt-signal)] [&>[data-slot=bubble-content]:is(button,a):hover]:bg-ink-76",
        secondary:
          "*:data-[slot=bubble-content]:bg-secondary *:data-[slot=bubble-content]:text-secondary-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-wash-firm",
        muted:
          "*:data-[slot=bubble-content]:bg-wash *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-wash-firm",
        tinted:
          "*:data-[slot=bubble-content]:bg-[color-mix(in_srgb,var(--pt-signal)_10%,var(--card))] *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_srgb,var(--pt-signal)_16%,var(--card))]",
        outline:
          "*:data-[slot=bubble-content]:bg-card data-stroke:*:data-[slot=bubble-content]:shadow-ring [&>[data-slot=bubble-content]:is(button,a):hover]:bg-wash",
        ghost:
          "*:data-[slot=bubble-content]:rounded-none *:data-[slot=bubble-content]:bg-transparent *:data-[slot=bubble-content]:p-0 [&>[data-slot=bubble-content]:is(button,a):hover]:bg-wash",
        destructive:
          "*:data-[slot=bubble-content]:bg-[color-mix(in_srgb,var(--destructive)_10%,var(--card))] *:data-[slot=bubble-content]:text-foreground [&>[data-slot=bubble-content]:is(button,a):hover]:bg-[color-mix(in_srgb,var(--destructive)_16%,var(--card))]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Bubble({
  variant = "default",
  align = "start",
  stroke = variant === "outline",
  className,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof bubbleVariants> & {
    align?: "start" | "end"
    stroke?: boolean
  }) {
  return (
    <div
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      data-stroke={stroke || undefined}
      className={cn(bubbleVariants({ variant }), className)}
      {...props}
    />
  )
}

function BubbleContent({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "w-fit max-w-full min-w-0 overflow-hidden rounded-lg px-4 py-2.5 text-prose font-normal wrap-break-word group-data-[align=end]/bubble:self-end [button]:text-start [button,a]:transition-[background-color,box-shadow,scale] [button,a]:duration-[160ms] [button,a]:ease-out-soft [button,a]:outline-none motion-safe:[button,a]:active:scale-[0.96] [button,a]:focus-visible:shadow-focus motion-reduce:[button,a]:transition-none",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "bubble-content",
    },
  })
}

const bubbleReactionsVariants = cva(
  "absolute z-10 flex h-[22px] w-fit shrink-0 items-center justify-center gap-1 rounded-full bg-card px-1.5 text-meta font-medium shadow-ring has-[button]:p-0",
  {
    variants: {
      side: {
        top: "top-0 -translate-y-3/4",
        bottom: "bottom-0 translate-y-3/4",
      },
      align: {
        start: "start-3",
        end: "end-3",
      },
    },
    defaultVariants: {
      side: "bottom",
      align: "end",
    },
  }
)

function BubbleReactions({
  side = "bottom",
  align = "end",
  className,
  ...props
}: React.ComponentProps<"div"> & {
  align?: "start" | "end"
  side?: "top" | "bottom"
}) {
  return (
    <div
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      className={cn(bubbleReactionsVariants({ side, align }), className)}
      {...props}
    />
  )
}

export { BubbleGroup, Bubble, BubbleContent, BubbleReactions }
