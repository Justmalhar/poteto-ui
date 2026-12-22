import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

import { Separator } from "@/components/ui/separator"

const buttonGroupVariants = cva(
  // A fused pill presses as one object; a segment shrinking alone would open slits at the seams.
  // An all outline group draws one ring itself, because neighboring translucent rings double up at the seams.
  "flex w-fit items-stretch transition-[scale] duration-[160ms] ease-out-soft motion-reduce:transition-none *:active:scale-100! motion-safe:has-[>[data-slot=button]:active:not([aria-haspopup],[aria-disabled=true])]:scale-[0.98] not-has-[>:not([data-variant=outline])]:shadow-ring not-has-[>:not([data-variant=outline])]:[&>*:not(:focus-visible,[aria-invalid=true])]:shadow-none *:focus-visible:relative *:focus-visible:z-10 [&>*:focus-visible]:border-transparent! has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-e-full [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "*:data-slot:rounded-e-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-e-full! [&>[data-slot]~[data-slot]]:rounded-s-none [&>[data-variant=outline]+[data-variant=outline]]:-ms-px not-has-[>:not([data-variant=outline])]:rounded-full not-has-[>:not([data-variant=outline])]:[&>*+*]:border-s",
        vertical:
          "flex-col pointer-coarse:*:after:h-full *:data-slot:rounded-lg *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-lg! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-variant=outline]+[data-variant=outline]]:-mt-px not-has-[>:not([data-variant=outline])]:rounded-lg not-has-[>:not([data-variant=outline])]:[&>*+*]:border-t",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  }
)

function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

function ButtonGroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center gap-1.5 rounded-full bg-wash px-3 text-ui font-medium text-ink-64 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  })
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch bg-rule data-horizontal:w-auto data-vertical:h-auto",
        className
      )}
      {...props}
    />
  )
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
}
