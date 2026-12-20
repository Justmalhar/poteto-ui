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

// A visible label truncated narrower than this many ems (about five letters) is a stub.
const MIN_LABEL_EM = 3

function isCramped(panel: HTMLElement) {
  const overflows = (el: HTMLElement) => el.scrollWidth > el.clientWidth + 1
  if (overflows(panel) || Array.from(panel.querySelectorAll<HTMLElement>("[data-slot=composer-panel-group]")).some(overflows)) return true
  return Array.from(panel.querySelectorAll<HTMLElement>("[data-slot=composer-panel-chip-label]")).some((label) => {
    const style = getComputedStyle(label)
    if (style.position === "absolute") return false
    return overflows(label) && label.clientWidth < MIN_LABEL_EM * parseFloat(style.fontSize)
  })
}

function ComposerPanel({ className, ref, ...props }: React.ComponentProps<"div">) {
  const own = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => own.current as HTMLDivElement, [])

  // Chips truncate while their labels stay readable. Once one would become a stub, chips with an icon drop to the icon
  // one at a time: the end group first, then the start group from the left, until the rest read in full.
  React.useLayoutEffect(() => {
    const panel = own.current
    if (!panel) return
    const fit = () => {
      const groups = Array.from(panel.querySelectorAll("[data-slot=composer-panel-group]")).reverse()
      const chips = groups.flatMap((group) => Array.from(group.querySelectorAll<HTMLElement>("[data-collapsible]")))
      chips.forEach((chip) => delete chip.dataset.compact)
      for (const chip of chips) {
        if (!isCramped(panel)) break
        chip.dataset.compact = ""
      }
    }
    // The panel's own size never depends on the fit, so observing it cannot loop. Content changes, like a new branch, come in as mutations.
    const resize = new ResizeObserver(fit)
    const mutations = new MutationObserver(fit)
    resize.observe(panel)
    mutations.observe(panel, { childList: true, subtree: true, characterData: true })
    return () => {
      resize.disconnect()
      mutations.disconnect()
    }
  }, [])

  return (
    <div
      ref={own}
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
      // Grid tracks share space evenly up to each chip's natural width, so a short chip stays whole while a long one truncates.
      className={cn("grid min-w-0 auto-cols-[minmax(0,max-content)] grid-flow-col items-center gap-0.5 first:shrink last:shrink-0 only:shrink", className)}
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
  /** Names the setting. A menu chip appends its current choice, so "Branch" is announced as "Branch, main". */
  "aria-label"?: string
}

function ComposerPanelChip({
  icon,
  label,
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  menuLabel,
  "aria-label": ariaLabel,
  className,
  ...props
}: ComposerPanelChipProps) {
  const [inner, setInner] = React.useState(defaultValue ?? options?.[0]?.value)
  const value = valueProp ?? inner
  const current = options?.find((option) => option.value === value)
  const glyph = current?.icon ?? icon
  const name = ariaLabel && current ? `${ariaLabel}, ${current.label}` : ariaLabel
  // A compact chip keeps its icon and gives its label to screen readers.
  const chipClass = cn(chipClassName, "data-compact:[&_[data-slot=composer-panel-chip-label]]:sr-only", className)

  const face = (
    <>
      {glyph}
      <span data-slot="composer-panel-chip-label" className="truncate">
        {current?.label ?? label}
      </span>
    </>
  )

  if (!options?.length) {
    return (
      <Button data-slot="composer-panel-chip" data-collapsible={glyph ? "" : undefined} type="button" variant="ghost" size="sm" aria-label={name} className={chipClass} {...props}>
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
            data-collapsible={glyph ? "" : undefined}
            type="button"
            variant="ghost"
            size="sm"
            aria-label={name}
            className={chipClass}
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
      // The mode gives way first: on a narrow panel it keeps its icon and gives its label to screen readers.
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
  return (
    <div data-slot="composer-panel-context" className={cn("flex shrink-0 items-center", className)}>
      <ContextRing used={used} window={total} size={14} showPercent />
    </div>
  )
}

export { ComposerPanel, ComposerPanelGroup, ComposerPanelChip, ComposerPanelMode, ComposerPanelContext, AGENT_MODES }
export type { AgentMode, ComposerPanelOption, ComposerPanelChipProps, ComposerPanelModeProps, ComposerPanelContextProps }
