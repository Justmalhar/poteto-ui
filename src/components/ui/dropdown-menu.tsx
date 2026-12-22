"use client"

import * as React from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"
import { Kbd } from "@/components/ui/kbd"
import { ChevronRightIcon, CheckIcon } from "lucide-react"

const SNAPPY = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const floatMotion =
  "origin-(--transform-origin) bg-popover text-popover-foreground [--card:var(--popover)] shadow-float outline-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-open:duration-[220ms] data-open:ease-out-soft data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98 data-closed:duration-[160ms] motion-reduce:data-open:zoom-in-100 motion-reduce:data-closed:zoom-out-100"

const menuPopupClassName = cn(
  "relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-[min(11rem,var(--available-width))] max-w-(--available-width) overflow-x-hidden overflow-y-auto overscroll-contain rounded-lg p-1.5",
  floatMotion
)

// Inset leaves room for a 16px icon plus the 8px gap inside 10px padding.
const menuItemClassName =
  "relative flex h-9 w-full cursor-default items-center gap-2 rounded-sm px-2.5 text-ui font-medium outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:ps-[34px] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-ink-3 data-highlighted:[&_svg:not([class*='text-'])]:text-foreground [&_svg]:transition-colors [&_svg]:duration-[160ms] data-[variant=destructive]:text-destructive-ink data-[variant=destructive]:[&_svg]:text-destructive!"

/**
 * The wash that slides between items. Mount it as the last child of a
 * `relative isolate` scroll container; it follows whichever descendant
 * carries `attribute` (and is not `="false"`).
 */
function MenuHighlight({ attribute = "data-highlighted", className }: { attribute?: string; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const [box, setBox] = React.useState<{
    x: number
    y: number
    width: number
    height: number
    visible: boolean
    jump: boolean
    variant?: string
  }>({ x: 0, y: 0, width: 0, height: 0, visible: false, jump: true })

  React.useEffect(() => {
    const container = ref.current?.parentElement
    if (!container) return
    const selector = `[${attribute}]:not([${attribute}="false"])`
    const resizeObserver = new ResizeObserver(() => update())
    resizeObserver.observe(container)
    let trackedItem: HTMLElement | undefined
    let shown = false

    const update = () => {
      const item = container.querySelector<HTMLElement>(selector)
      if (trackedItem !== item) {
        if (trackedItem) resizeObserver.unobserve(trackedItem)
        if (item) resizeObserver.observe(item)
        trackedItem = item ?? undefined
      }
      if (!item) {
        shown = false
        setBox((b) => (b.visible ? { ...b, visible: false } : b))
        return
      }
      // offsetTop ignores the popup's open scale, which getBoundingClientRect would not.
      let x = 0
      let y = 0
      let node: HTMLElement | null = item
      while (node && node !== container) {
        x += node.offsetLeft
        y += node.offsetTop
        node = node.offsetParent as HTMLElement | null
      }
      if (node !== container) {
        const a = item.getBoundingClientRect()
        const c = container.getBoundingClientRect()
        x = a.left - c.left + container.scrollLeft
        y = a.top - c.top + container.scrollTop
      }
      const nextBox = {
        x,
        y,
        width: item.offsetWidth,
        height: item.offsetHeight,
        visible: true,
        jump: !shown,
        variant: item.dataset.variant,
      }
      setBox((previous) =>
        previous.visible &&
        previous.x === nextBox.x &&
        previous.y === nextBox.y &&
        previous.width === nextBox.width &&
        previous.height === nextBox.height &&
        previous.variant === nextBox.variant
          ? previous
          : nextBox
      )
      shown = true
    }

    update()
    const observer = new MutationObserver(update)
    observer.observe(container, { subtree: true, childList: true, attributes: true, attributeFilter: [attribute, "data-variant"] })
    return () => {
      observer.disconnect()
      resizeObserver.disconnect()
    }
  }, [attribute])

  const fade = { duration: 0.16, ease: "easeOut" } as const

  return (
    <motion.div
      ref={ref}
      aria-hidden
      data-slot="menu-highlight"
      data-variant={box.variant}
      className={cn(
        "pointer-events-none absolute top-0 left-0 -z-10 rounded-sm bg-wash-firm data-[variant=destructive]:bg-[color-mix(in_srgb,var(--destructive)_12%,var(--popover))]",
        className
      )}
      initial={false}
      animate={{ x: box.x, y: box.y, width: box.width, height: box.height, opacity: box.visible ? 1 : 0 }}
      transition={box.jump || reduce ? { duration: 0, opacity: fade } : { ...SNAPPY, opacity: fade }}
    />
  )
}

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 6,
  className,
  children,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<MenuPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="isolate z-50 outline-none"
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup data-slot="dropdown-menu-content" className={cn(menuPopupClassName, className)} {...props}>
          {children}
          <MenuHighlight />
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      data-inset={inset || undefined}
      className={cn("px-2.5 pt-2 pb-1 text-caption text-muted-foreground data-inset:ps-[34px]", className)}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset || undefined}
      data-variant={variant}
      className={cn("group/dropdown-menu-item", menuItemClassName, className)}
      {...props}
    />
  )
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset || undefined}
      className={cn(menuItemClassName, "data-popup-open:not-data-highlighted:bg-wash", className)}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:rotate-180" aria-hidden="true" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -6,
  side = "inline-end",
  // The trigger row sits 6px inside the parent menu, so 10 leaves a 4px gap between the two panels.
  sideOffset = 10,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn("w-auto", className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset || undefined}
      className={cn(menuItemClassName, "pe-9", className)}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute end-2.5 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator
          keepMounted
          className="inline-flex transition-[scale,opacity] duration-[220ms] ease-pop data-unchecked:scale-75 data-unchecked:opacity-0 motion-reduce:transition-none"
        >
          <CheckIcon className="text-foreground" aria-hidden="true" />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset || undefined}
      className={cn(menuItemClassName, "pe-9", className)}
      {...props}
    >
      <span
        className="pointer-events-none absolute end-2.5 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator
          keepMounted
          className="inline-flex transition-[scale,opacity] duration-[220ms] ease-pop data-unchecked:scale-75 data-unchecked:opacity-0 motion-reduce:transition-none"
        >
          <CheckIcon className="text-foreground" aria-hidden="true" />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<typeof Kbd>) {
  return <Kbd data-slot="dropdown-menu-shortcut" className={cn("ms-auto", className)} {...props} />
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  MenuHighlight,
  floatMotion,
  menuItemClassName,
  menuPopupClassName,
}
