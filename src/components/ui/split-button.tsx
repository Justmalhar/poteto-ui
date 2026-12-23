"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button, type ButtonProps } from "@/components/ui/button"
import { ButtonGroup, ButtonGroupSeparator } from "@/components/ui/button-group"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

type SplitButtonProps = Omit<ButtonProps, "variant" | "size" | "className"> & {
  variant?: "default" | "secondary" | "outline" | "destructive"
  size?: "xs" | "sm" | "default" | "lg"
  /** The menu's rows, from the dropdown menu parts. */
  menu: React.ReactNode
  /** Names the arrow for people who cannot see it, such as "More ways to send". */
  menuLabel: string
  align?: "start" | "end"
  /** Classes for the pill that holds both parts. */
  className?: string
}

const ICON = { xs: "icon-xs", sm: "icon-sm", default: "icon", lg: "icon-lg" } as const

const SEAM = {
  default: "bg-ink-76",
  secondary: "",
  destructive: "bg-[color-mix(in_srgb,var(--destructive)_24%,var(--card))]",
}

function SplitButton({ variant = "default", size = "default", menu, menuLabel, align = "end", loading, disabled, className, ...props }: SplitButtonProps) {
  const group = React.useRef<HTMLDivElement>(null)
  return (
    <ButtonGroup ref={group} data-slot="split-button" className={cn("max-w-full", className)}>
      <Button variant={variant} size={size} loading={loading} disabled={disabled} {...props} />
      {/* Outline segments draw their own seam. */}
      {variant !== "outline" && <ButtonGroupSeparator className={cn(SEAM[variant], disabled && "opacity-50")} />}
      <DropdownMenu>
        <DropdownMenuTrigger
          disabled={disabled || loading}
          aria-label={menuLabel}
          render={<Button variant={variant} size={ICON[size]} />}
          // While loading the pill stays whole: only the arrow steps back, not its half of the fill.
          className={cn("group/split", loading && "disabled:opacity-100 [&_svg]:opacity-50")}
        >
          <ChevronDownIcon aria-hidden className="transition-[rotate] duration-[220ms] ease-out-soft group-data-popup-open/split:rotate-180 motion-reduce:transition-none" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align={align}
          // The menu hangs off the arrow, but it lines up with the whole pill.
          alignOffset={({ anchor }) => (align === "start" ? anchor.width - (group.current?.offsetWidth ?? anchor.width) : 0)}
          className="w-64 max-w-(--available-width)">
          {menu}
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}

export { SplitButton }
export type { SplitButtonProps }
