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
    thumbId?: string
  }
>({
  size: "default",
  variant: "default",
  spacing: 0,
})

function ToggleGroup({
  className,
  variant,
  size,
  spacing: spacingProp,
  orientation = "horizontal",
  multiple,
  children,
  style,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: number
  }) {
  const id = React.useId()
  const spacing = spacingProp ?? (variant === "outline" ? 2 : 0)

  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant ?? "default"}
      data-size={size}
      data-spacing={spacing}
      orientation={orientation}
      multiple={multiple}
      style={(state) => ({
        "--gap": spacing,
        ...(typeof style === "function" ? style(state) : style),
      }) as React.CSSProperties}
      className={(state) => cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-full data-vertical:flex-col data-vertical:items-stretch",
        "data-[variant=default]:bg-wash data-[variant=default]:p-0.5 data-[variant=default]:data-vertical:rounded-lg data-vertical:[&>[data-slot=toggle-group-item]]:after:inset-0 data-vertical:[&>[data-slot=toggle-group-item]]:after:h-full data-vertical:[&>[data-slot=toggle-group-item]]:after:translate-0",
        typeof className === "function" ? className(state) : className
      )}
      {...props}
    >
      {/* Single selection shares a sliding thumb. Multiple selections fade in independently. */}
      <ToggleGroupContext.Provider value={{ variant, size, spacing, thumbId: multiple ? undefined : id }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  render,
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
      className={(state) => cn(
        toggleVariants({ variant: resolvedVariant, size: context.size || size }),
        "shrink-0 focus:z-10 focus-visible:z-10",
        segmented && !render && "hover:bg-wash-firm data-pressed:bg-transparent data-pressed:hover:bg-transparent",
        typeof className === "function" ? className(state) : className
      )}
      render={render ?? ((renderProps, state) => (
        <button {...renderProps}>
          {segmented && state.pressed && (
            <motion.span
              aria-hidden
              layoutId={reduce ? undefined : context.thumbId}
              initial={reduce || context.thumbId ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={reduce ? { duration: 0 } : snappy}
              className="absolute inset-0 rounded-[inherit] bg-card shadow-ring dark:bg-rule"
            />
          )}
          <span className="relative inline-flex items-center gap-1.5">{renderProps.children}</span>
        </button>
      ))}
      {...props}
    >
      {children}
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem }
