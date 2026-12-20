"use client"

import * as React from "react"
import { ChevronDownIcon, InfinityIcon, ListChecksIcon, MessageCircleIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { Button, type ButtonProps } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ContextRing } from "@/components/ai/context-meter"

type ComposerPanelOption = {
  value: string
  label: string
  icon?: React.ReactNode
  description?: string
}

function ComposerPanel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-panel"
      className={cn("@container/panel flex h-7 w-full min-w-0 items-center justify-between gap-2 text-caption text-ink-64", className)}
      {...props}
    />
  )
}

function ComposerPanelGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="composer-panel-group"
      className={cn("flex min-w-0 items-center gap-0.5 first:shrink last:shrink-0 only:shrink", className)}
      {...props}
    />
  )
}

const chipClassName =
  "h-7 min-w-0 shrink gap-1.5 px-2 text-caption font-medium text-ink-64 hover:text-foreground aria-expanded:text-foreground has-data-[icon=inline-end]:pr-1.5 [&_svg:not([class*='size-'])]:size-3.5"

type ComposerPanelChipProps = Omit<ButtonProps, "value" | "defaultValue" | "children"> & {
  icon?: React.ReactNode
  /** Shown when there are no options; with options the chosen option's label shows instead. */
  label?: React.ReactNode
  /** Turns the chip into a menu trigger with a chevron. */
  options?: ComposerPanelOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Heading inside the menu. */
  menuLabel?: string
}

function ComposerPanelChip({
  icon,
  label,
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  menuLabel,
  className,
  ...props
}: ComposerPanelChipProps) {
  const [inner, setInner] = React.useState(defaultValue ?? options?.[0]?.value)
  const value = valueProp ?? inner
  const current = options?.find((option) => option.value === value)

  const face = (
    <>
      {current?.icon ?? icon}
      <span data-slot="composer-panel-chip-label" className="truncate">
        {current?.label ?? label}
      </span>
    </>
  )

  if (!options?.length) {
    return (
      <Button data-slot="composer-panel-chip" type="button" variant="ghost" size="sm" className={cn(chipClassName, className)} {...props}>
        {face}
      </Button>
    )
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            data-slot="composer-panel-chip"
            type="button"
            variant="ghost"
            size="sm"
            className={cn(chipClassName, className)}
            {...props}
          />
        }
      >
        {face}
        <ChevronDownIcon data-icon="inline-end" aria-hidden className="size-3 shrink-0 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-auto min-w-48">
        <DropdownMenuGroup>
          {menuLabel && <DropdownMenuLabel>{menuLabel}</DropdownMenuLabel>}
          <DropdownMenuRadioGroup
            value={value}
            onValueChange={(next: string) => {
              if (valueProp === undefined) setInner(next)
              onValueChange?.(next)
            }}
          >
            {options.map((option) => (
              <DropdownMenuRadioItem
                key={option.value}
                value={option.value}
                closeOnClick
                className={option.description ? "h-auto min-h-9 py-1.5" : undefined}
              >
                {option.icon}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description && (
                    <span className="truncate text-caption font-normal text-muted-foreground">{option.description}</span>
                  )}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

type AgentMode = "agent" | "ask" | "plan"

const AGENT_MODES: ComposerPanelOption[] = [
  { value: "agent", label: "Agent", icon: <InfinityIcon />, description: "Edits files and runs tools" },
  { value: "ask", label: "Ask", icon: <MessageCircleIcon />, description: "Answers without changing anything" },
  { value: "plan", label: "Plan", icon: <ListChecksIcon />, description: "Drafts a plan for you to approve" },
]

type ComposerPanelModeProps = Omit<ComposerPanelChipProps, "options" | "value" | "defaultValue" | "onValueChange"> & {
  modes?: ComposerPanelOption[]
  value?: AgentMode | (string & {})
  defaultValue?: AgentMode | (string & {})
  onValueChange?: (mode: string) => void
}

function ComposerPanelMode({ modes = AGENT_MODES, defaultValue = "agent", menuLabel = "Mode", className, ...props }: ComposerPanelModeProps) {
  return (
    <ComposerPanelChip
      aria-label="Agent mode"
      options={modes}
      defaultValue={defaultValue}
      menuLabel={menuLabel}
      // On a narrow panel the mode keeps its icon and gives its label to screen readers.
      className={cn("@max-sm/panel:[&_[data-slot=composer-panel-chip-label]]:sr-only", className)}
      {...props}
    />
  )
}

type ComposerPanelContextProps = {
  /** Thousands of tokens used. */
  used: number
  /** Window size in thousands of tokens. */
  window?: number
  className?: string
}

function ComposerPanelContext({ used, window: total = 200, className }: ComposerPanelContextProps) {
  const percent = Math.round(Math.min(Math.max(used / total, 0), 1) * 100)
  return (
    <div data-slot="composer-panel-context" className={cn("flex shrink-0 items-center", className)}>
      <ContextRing used={used} window={total} size={14} className="size-7" />
      <span aria-hidden className="-ms-0.5 pe-1 font-medium tabular-nums">
        {percent}%
      </span>
    </div>
  )
}

export { ComposerPanel, ComposerPanelGroup, ComposerPanelChip, ComposerPanelMode, ComposerPanelContext, AGENT_MODES }
export type { AgentMode, ComposerPanelOption, ComposerPanelChipProps, ComposerPanelModeProps, ComposerPanelContextProps }
