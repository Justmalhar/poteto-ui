"use client"

import * as React from "react"
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"
import { EllipsisIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { toggleVariants } from "@/components/ui/toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

// Space between two buttons, and between two groups with their hairline. Matches gap-0.5 and the group classes.
const GAP = 2
const GROUP_GAP = 13

type Entry = { priority: number; group: string; width: number }
type ToolbarContextValue = {
  /** The same children render twice: once in the bar, once in the More menu. */
  place: "bar" | "menu"
  folded: ReadonlySet<string>
  register: (label: string, entry: Omit<Entry, "width">) => () => void
  vertical: boolean
}

const ToolbarContext = React.createContext<ToolbarContextValue | null>(null)
const ToolbarGroupContext = React.createContext("")

const NONE: ReadonlySet<string> = new Set()

type ToolbarProps = Omit<ToolbarPrimitive.Root.Props, "className"> & {
  /** Names the row, such as "Formatting". */
  "aria-label": string
  className?: string
  /** Names the menu that holds what does not fit. */
  moreLabel?: string
}

function Toolbar({ orientation = "horizontal", moreLabel = "More", disabled, className, children, onKeyDown, ...props }: ToolbarProps) {
  const vertical = orientation === "vertical"
  const frame = React.useRef<HTMLDivElement>(null)
  const root = React.useRef<HTMLDivElement>(null)
  const more = React.useRef<HTMLButtonElement>(null)
  const entries = React.useRef(new Map<string, Entry>())
  const hadFocus = React.useRef(false)
  const [folded, setFolded] = React.useState(NONE)

  const measure = React.useCallback(() => {
    if (vertical || !frame.current || !root.current) return
    const all = entries.current
    // A folded button is not in the bar, so its last known width stands in for it.
    for (const node of root.current.querySelectorAll<HTMLElement>("[data-toolbar-item]")) {
      const entry = all.get(node.dataset.toolbarItem ?? "")
      if (entry) entry.width = node.offsetWidth + 0.5
    }
    const style = getComputedStyle(root.current)
    const room = frame.current.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd)
    const next = new Set<string>()
    const needed = () => {
      const shown = [...all].filter(([label]) => !next.has(label)).map(([, entry]) => entry)
      const groups = new Set(shown.map((entry) => entry.group)).size
      const buttons = shown.reduce((sum, entry) => sum + entry.width, 0)
      return buttons + (shown.length - groups) * GAP + Math.max(0, groups - 1) * GROUP_GAP + (next.size ? GAP + (more.current?.offsetWidth ?? 32) : 0)
    }
    // Lowest priority folds first, and the last one of equals.
    const order = [...all].map(([label, entry], index) => ({ label, priority: entry.priority, index })).sort((a, b) => a.priority - b.priority || b.index - a.index)
    while (order.length && needed() > room) next.add(order.shift()!.label)
    hadFocus.current = root.current.contains(document.activeElement)
    setFolded((current) => (current.size === next.size && [...next].every((label) => current.has(label)) ? current : next))
  }, [vertical])

  // ponytail: buttons added later rank after the existing ones when priorities tie, set a priority if that matters.
  const register = React.useCallback<ToolbarContextValue["register"]>((label, entry) => {
    entries.current.set(label, { width: entries.current.get(label)?.width ?? 32, ...entry })
    return () => entries.current.delete(label)
  }, [])

  React.useLayoutEffect(() => {
    measure()
    if (vertical || !frame.current || !root.current) return
    const observer = new ResizeObserver(measure)
    observer.observe(frame.current)
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [measure, vertical, children])

  // The focused button may be the one that just folded.
  React.useLayoutEffect(() => {
    if (hadFocus.current && document.activeElement === document.body) more.current?.focus()
  }, [folded])

  const shared = { folded, register, vertical }

  return (
    <div ref={frame} data-slot="toolbar-frame" className={cn("min-w-0", vertical ? "w-fit" : "w-full")}>
      <ToolbarPrimitive.Root
        ref={root}
        data-slot="toolbar"
        orientation={orientation}
        disabled={disabled}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (event.defaultPrevented || (event.key !== "Home" && event.key !== "End") || !root.current?.contains(event.target as Node)) return
          event.preventDefault()
          const buttons = root.current.querySelectorAll("button")
          buttons[event.key === "Home" ? 0 : buttons.length - 1]?.focus()
        }}
        className={cn(
          "flex w-fit gap-0.5 rounded-full bg-card p-1 text-foreground shadow-ring",
          vertical ? "flex-col" : "max-w-full items-center",
          className
        )}
        {...props}
      >
        <ToolbarContext value={{ place: "bar", ...shared }}>{children}</ToolbarContext>
        {folded.size > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <ToolbarPrimitive.Button
                  ref={more}
                  aria-label={moreLabel}
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "size-8 text-ink-3 hover:text-foreground pointer-coarse:size-11")}
                />
              }
            >
              <EllipsisIcon aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 [&>[role=group]:empty]:hidden [&>[role=group]:not(:empty)~[role=group]:not(:empty)]:-mx-1.5 [&>[role=group]:not(:empty)~[role=group]:not(:empty)]:mt-1.5 [&>[role=group]:not(:empty)~[role=group]:not(:empty)]:border-t [&>[role=group]:not(:empty)~[role=group]:not(:empty)]:p-1.5 [&>[role=group]:not(:empty)~[role=group]:not(:empty):not(:has(~[role=group]:not(:empty)))]:pb-0"
            >
              <ToolbarContext value={{ place: "menu", ...shared }}>{children}</ToolbarContext>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </ToolbarPrimitive.Root>
    </div>
  )
}

/** Buttons that belong together. A hairline separates it from the group before. */
function ToolbarGroup({ className, children, disabled, ...props }: Omit<ToolbarPrimitive.Group.Props, "className"> & { className?: string }) {
  const id = React.useId()
  const toolbar = React.useContext(ToolbarContext)
  if (toolbar?.place === "menu") {
    return <DropdownMenuGroup aria-label={props["aria-label"]}>{children}</DropdownMenuGroup>
  }
  return (
    <ToolbarGroupContext value={id}>
      <ToolbarPrimitive.Group
        data-slot="toolbar-group"
        disabled={disabled}
        className={cn(
          "flex gap-0.5 empty:hidden",
          toolbar?.vertical
            ? "flex-col items-center [[data-slot=toolbar-group]:not(:empty)~&]:relative [[data-slot=toolbar-group]:not(:empty)~&]:mt-[11px] [[data-slot=toolbar-group]:not(:empty)~&]:before:absolute [[data-slot=toolbar-group]:not(:empty)~&]:before:-top-[7px] [[data-slot=toolbar-group]:not(:empty)~&]:before:h-px [[data-slot=toolbar-group]:not(:empty)~&]:before:w-4 [[data-slot=toolbar-group]:not(:empty)~&]:before:bg-rule"
            : "items-center [[data-slot=toolbar-group]:not(:empty)~&]:relative [[data-slot=toolbar-group]:not(:empty)~&]:ms-[11px] [[data-slot=toolbar-group]:not(:empty)~&]:before:absolute [[data-slot=toolbar-group]:not(:empty)~&]:before:-start-[7px] [[data-slot=toolbar-group]:not(:empty)~&]:before:h-4 [[data-slot=toolbar-group]:not(:empty)~&]:before:w-px [[data-slot=toolbar-group]:not(:empty)~&]:before:bg-rule",
          className
        )}
        {...props}
      >
        {children}
      </ToolbarPrimitive.Group>
    </ToolbarGroupContext>
  )
}

type ToolbarButtonProps = Omit<React.ComponentProps<"button">, "onClick" | "children" | "type"> & {
  /** The name, the tooltip and the menu text. Must be unique in its toolbar. */
  label: string
  icon?: React.ReactNode
  /** Shows the label beside the icon. */
  showLabel?: boolean
  onClick?: () => void
  /** Makes it a toggle. It becomes a ticked item in the menu. */
  pressed?: boolean
  /** Higher stays in the bar longer. */
  priority?: number
  /** Shown in the tooltip and the menu, such as "⌘B". */
  shortcut?: string
  /** Why it is disabled. It can still be reached, so people can find out. */
  disabledReason?: string
}

function ToolbarButton({
  label,
  icon,
  showLabel = icon === undefined,
  onClick,
  pressed,
  priority = 0,
  shortcut,
  disabled,
  disabledReason,
  className,
  ...props
}: ToolbarButtonProps) {
  const toolbar = React.useContext(ToolbarContext)
  const group = React.useContext(ToolbarGroupContext)
  if (!toolbar) throw new Error("ToolbarButton must be inside Toolbar")
  const { place, folded, register, vertical } = toolbar

  React.useLayoutEffect(() => (place === "bar" ? register(label, { priority, group }) : undefined), [place, register, label, priority, group])

  if (folded.has(label) !== (place === "menu")) return null

  if (place === "menu") {
    const body = (
      <>
        {icon}
        <span className="flex min-w-0 flex-col">
          <span className="truncate">{label}</span>
          {disabled && disabledReason && <span className="text-caption text-muted-foreground">{disabledReason}</span>}
        </span>
        {shortcut && <DropdownMenuShortcut>{shortcut}</DropdownMenuShortcut>}
      </>
    )
    const size = disabled && disabledReason ? "h-auto py-2" : undefined
    return pressed === undefined ? (
      <DropdownMenuItem disabled={disabled} onClick={onClick} className={size}>
        {body}
      </DropdownMenuItem>
    ) : (
      <DropdownMenuCheckboxItem disabled={disabled} checked={pressed} onCheckedChange={() => onClick?.()} className={size}>
        {body}
      </DropdownMenuCheckboxItem>
    )
  }

  const button = (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      data-toolbar-item={label}
      data-pressed={pressed || undefined}
      aria-pressed={pressed}
      aria-label={showLabel ? undefined : label}
      disabled={disabled}
      onClick={() => onClick?.()}
      className={cn(
        toggleVariants(),
        "shrink-0 aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:hover:text-ink-64",
        showLabel ? icon && "ps-2.5" : "size-8 px-0 pointer-coarse:size-11",
        className
      )}
      {...props}
    >
      {icon}
      {showLabel && label}
    </ToolbarPrimitive.Button>
  )
  const reason = disabled && disabledReason
  if (showLabel && !shortcut && !reason) return button
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side={vertical ? "right" : "top"}>
        {reason || label}
        {shortcut && !reason && <Kbd>{shortcut}</Kbd>}
      </TooltipContent>
    </Tooltip>
  )
}

export { Toolbar, ToolbarGroup, ToolbarButton }
export type { ToolbarProps, ToolbarButtonProps }
