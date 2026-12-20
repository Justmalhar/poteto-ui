"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { type VariantProps } from "class-variance-authority"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

import { toggleVariants } from "@/components/ui/toggle"

const snappy = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
    thumbId?: string
  }
>({
  size: "default",
  variant: "default",
  spacing: 0,
  orientation: "horizontal",
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing: spacingProp,
  orientation = "horizontal",
  multiple,
  children,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
    orientation?: "horizontal" | "vertical"
  }) {
  const id = React.useId()
  const spacing = spacingProp ?? (variant === "outline" ? 2 : 0)

  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant ?? "default"}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      multiple={multiple}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-full data-vertical:flex-col data-vertical:items-stretch",
        "data-[variant=default]:bg-wash data-[variant=default]:p-0.5 data-[variant=default]:data-vertical:rounded-[18px]",
        className
      )}
      {...props}
    >
      {/* The sliding thumb only makes sense when one item is pressed at a time; multi-select items fade their own. */}
      <ToggleGroupContext.Provider value={{ variant, size, spacing, orientation, thumbId: multiple ? undefined : id }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext)
  const reduce = useReducedMotion()
  const resolvedVariant = context.variant || variant
  const segmented = resolvedVariant !== "outline"

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={resolvedVariant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        toggleVariants({ variant: resolvedVariant, size: context.size || size }),
        "shrink-0 focus:z-10 focus-visible:z-10",
        segmented && "hover:bg-transparent data-pressed:bg-transparent",
        className
      )}
      render={(renderProps, state) => (
        <button {...renderProps}>
          {segmented && state.pressed && (
            <motion.span
              aria-hidden
              layoutId={context.thumbId}
              initial={context.thumbId ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={reduce ? { duration: 0 } : snappy}
              className="absolute inset-0 rounded-full bg-card shadow-ring"
            />
          )}
          <span className="relative inline-flex items-center gap-[inherit]">{renderProps.children}</span>
        </button>
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem }
