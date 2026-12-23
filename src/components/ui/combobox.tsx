"use client"

import * as React from "react"
import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { cn } from "@/lib/utils"
import { MenuHighlight, floatMotion, menuItemClassName } from "@/components/ui/dropdown-menu"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"
import { ChevronDownIcon, XIcon, CheckIcon, PlusIcon } from "lucide-react"

const Combobox = ComboboxPrimitive.Root

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
      <ChevronDownIcon aria-hidden className="pointer-events-none size-4 text-ink-3 transition-[rotate] duration-[220ms] ease-out-soft in-data-popup-open:rotate-180 motion-reduce:transition-none" />
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      aria-label="Clear"
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <ComboboxPrimitive.InputGroup render={<InputGroup className={typeof className === "function" ? "w-auto" : cn("w-auto", className)} />}>
      <ComboboxPrimitive.Input
        className={typeof className === "function" ? className : undefined}
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      {(showTrigger || showClear) && <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            aria-label="Show options"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="data-pressed:bg-transparent"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>}
      {children}
    </ComboboxPrimitive.InputGroup>
  )
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "anchor"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          className={cn(
            "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) overflow-hidden rounded-lg has-[>[data-slot=input-group]]:min-w-[min(calc(var(--anchor-width)+--spacing(7)),var(--available-width))] *:data-[slot=input-group]:m-1.5 *:data-[slot=input-group]:mb-0",
            floatMotion,
            className
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      className={cn(
        "no-scrollbar relative isolate max-h-[min(calc(--spacing(72)_-_--spacing(9)),calc(var(--available-height)_-_--spacing(9)))] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 data-empty:p-0",
        className
      )}
      render={(listProps) => (
        <div {...listProps}>
          {listProps.children}
          <MenuHighlight />
        </div>
      )}
      {...props}
    />
  )
}

function ComboboxItem({
  className,
  children,
  ...props
}: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        menuItemClassName,
        "pe-9",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute end-2.5 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none text-foreground" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-2.5 pt-2 pb-1 text-caption text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-6 text-center text-ui text-muted-foreground group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

function ComboboxChips({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof ComboboxPrimitive.Chips> &
  ComboboxPrimitive.Chips.Props) {
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      className={cn(
        "flex min-h-9 flex-wrap items-center gap-1 rounded-sm bg-transparent px-3 py-1 text-ui shadow-ring transition-[background-color,box-shadow] duration-[160ms] ease-out-soft not-has-data-[slot=combobox-chip]:hover:bg-wash-faint focus-within:bg-transparent focus-within:shadow-[0_0_0_1px_var(--ring)] has-aria-invalid:shadow-[0_0_0_1px_var(--destructive)] has-data-[slot=combobox-chip]:px-1.5 motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

function ComboboxChip({
  className,
  children,
  showRemove = true,
  ...props
}: ComboboxPrimitive.Chip.Props & {
  showRemove?: boolean
}) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-6 w-fit items-center justify-center gap-1 rounded-full bg-wash px-2.5 text-caption font-medium whitespace-nowrap text-foreground animate-in fade-in-0 zoom-in-90 duration-[220ms] ease-pop has-disabled:pointer-events-none has-disabled:cursor-not-allowed has-disabled:opacity-50 has-data-[slot=combobox-chip-remove]:pe-0.5 motion-reduce:animate-none",
        className
      )}
      {...props}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          render={<Button variant="ghost" size="icon-xs" />}
          className="-ms-0.5 size-5 text-ink-3 hover:text-foreground"
          data-slot="combobox-chip-remove"
          aria-label="Remove"
        >
          <XIcon className="pointer-events-none" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  )
}

/**
 * Chips that fold to the first few and a count while the field is at rest. They all show once focus is
 * inside, so Backspace never removes one that cannot be seen.
 */
function ComboboxChipList<Value>({ values, max = 2, children }: { values: Value[]; max?: number; children: (value: Value) => React.ReactNode }) {
  const folded = values.length - max
  return (
    <>
      {values.slice(0, max).map(children)}
      {folded > 0 && (
        <>
          <span data-slot="combobox-chip-fold" className="hidden in-[[data-slot=combobox-chips]:focus-within]:contents">
            {values.slice(max).map(children)}
          </span>
          <span
            data-slot="combobox-chip-count"
            className="flex h-6 items-center rounded-full bg-wash px-2 text-caption font-medium text-foreground tabular-nums in-[[data-slot=combobox-chips]:focus-within]:hidden"
          >
            <span aria-hidden>+{folded}</span>
            <span className="sr-only">and {folded} more</span>
          </span>
        </>
      )}
    </>
  )
}

/** Adds what was typed to the end of the list, unless a value with that name is there already. */
function withNewItem(items: string[], query: string) {
  const name = query.trim()
  const known = items.some((item) => item.toLowerCase() === name.toLowerCase())
  return name && !known ? [...items, name] : items
}

/** The row that makes a new value out of what was typed. */
function ComboboxCreateItem({ children, value, ...props }: ComboboxPrimitive.Item.Props) {
  return (
    <ComboboxItem data-create value={value} {...props}>
      <PlusIcon />
      <span className="min-w-0 truncate">{children ?? <>Create <q>{String(value)}</q></>}</span>
    </ComboboxItem>
  )
}

function ComboboxChipsInput({
  className,
  ...props
}: ComboboxPrimitive.Input.Props) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      className={cn("min-w-16 flex-1 bg-transparent outline-none placeholder:text-muted-foreground", className)}
      {...props}
    />
  )
}

function useComboboxAnchor() {
  return React.useRef<HTMLDivElement | null>(null)
}

export {
  Combobox,
  ComboboxInput,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxChips,
  ComboboxChip,
  ComboboxChipList,
  ComboboxChipsInput,
  ComboboxCreateItem,
  ComboboxTrigger,
  ComboboxValue,
  useComboboxAnchor,
  withNewItem,
}
