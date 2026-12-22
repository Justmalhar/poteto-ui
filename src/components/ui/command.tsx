"use client"

import * as React from "react"
import { Command as CommandPrimitive } from "cmdk"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Kbd } from "@/components/ui/kbd"
import { MenuHighlight } from "@/components/ui/dropdown-menu"
import { SearchIcon, CheckIcon } from "lucide-react"

function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
  return (
    <CommandPrimitive
      data-slot="command"
      className={cn("flex size-full flex-col overflow-hidden rounded-lg bg-popover p-1.5 text-popover-foreground [--card:var(--popover)]", className)}
      {...props}
    />
  )
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run...",
  children,
  className,
  showCloseButton = false,
  ...props
}: Omit<React.ComponentProps<typeof Dialog>, "children"> & {
  title?: string
  description?: string
  className?: string
  showCloseButton?: boolean
  children: React.ReactNode
}) {
  return (
    <Dialog {...props}>
      <DialogContent
        className={cn("top-1/3 translate-y-0 overflow-hidden rounded-xl p-0 *:data-[slot=command]:rounded-xl", className)}
        showCloseButton={showCloseButton}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}

function CommandInput({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Input>) {
  return (
    <div
      data-slot="command-input-wrapper"
      className="mb-1.5 flex h-9 shrink-0 items-center gap-2 rounded-sm bg-wash px-2.5 transition-[background-color] duration-[160ms] focus-within:bg-wash-firm has-[:focus-visible]:shadow-focus forced-colors:has-[:focus-visible]:outline-2 motion-reduce:transition-none"
    >
      <SearchIcon aria-hidden className="size-4 shrink-0 text-ink-3" />
      <CommandPrimitive.Input
        data-slot="command-input"
        className={cn(
          "w-full min-w-0 bg-transparent text-title md:text-ui font-medium outline-none placeholder:text-ink-64 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        {...props}
      />
    </div>
  )
}

function CommandList({ className, children, ...props }: React.ComponentProps<typeof CommandPrimitive.List>) {
  return (
    <CommandPrimitive.List
      data-slot="command-list"
      className={cn(
        "no-scrollbar max-h-72 scroll-py-1.5 overflow-x-hidden overflow-y-auto overscroll-contain outline-none **:[[cmdk-list-sizer]]:relative **:[[cmdk-list-sizer]]:isolate",
        className
      )}
      {...props}
    >
      {children}
      <MenuHighlight attribute="data-selected" />
    </CommandPrimitive.List>
  )
}

function CommandEmpty({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className={cn("py-6 text-center text-ui text-ink-64", className)}
      {...props}
    />
  )
}

function CommandGroup({ className, ref, ...props }: React.ComponentProps<typeof CommandPrimitive.Group>) {
  return (
    <CommandPrimitive.Group
      ref={(node) => {
        confineScroll(node?.querySelector<HTMLElement>("[cmdk-group-heading]") ?? null)
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      data-slot="command-group"
      className={cn(
        "overflow-hidden text-foreground **:[[cmdk-group-heading]]:px-2.5 **:[[cmdk-group-heading]]:pt-2 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-caption **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-ink-64",
        className
      )}
      {...props}
    />
  )
}

function CommandSeparator({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Separator>) {
  return (
    <CommandPrimitive.Separator
      aria-hidden
      data-slot="command-separator"
      className={cn("-mx-1.5 my-1.5 h-px bg-border", className)}
      {...props}
    />
  )
}

// cmdk keeps the selected row visible with scrollIntoView({ block: "nearest" }),
// which also scrolls the page, so an inline palette below the fold drags the
// page to it on mount. Rows and group headings scroll only their list instead.
function scrollWithinList(this: HTMLElement) {
  const list = this.closest<HTMLElement>("[cmdk-list]")
  if (!list) return
  const pad = parseFloat(getComputedStyle(list).scrollPaddingTop) || 0
  const box = list.getBoundingClientRect()
  const row = this.getBoundingClientRect()
  if (row.top < box.top + pad) list.scrollTop -= box.top + pad - row.top
  else if (row.bottom > box.bottom - pad) list.scrollTop += row.bottom - box.bottom + pad
}

function confineScroll(node: HTMLElement | null) {
  if (node) node.scrollIntoView = scrollWithinList
}

function CommandItem({ className, children, ref, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
  return (
    <CommandPrimitive.Item
      ref={(node) => {
        confineScroll(node)
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      data-slot="command-item"
      className={cn(
        "group/command-item relative flex h-9 cursor-default items-center gap-2 rounded-sm px-2.5 text-ui font-medium outline-none select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:transition-colors [&_svg]:duration-[160ms] motion-reduce:[&_svg]:transition-none [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-ink-3 data-[selected=true]:[&_svg:not([class*='text-'])]:text-foreground",
        className
      )}
      {...props}
    >
      {children}
      <CheckIcon aria-hidden className="ms-auto hidden text-foreground group-data-[checked=true]/command-item:block group-has-data-[slot=command-shortcut]/command-item:hidden" />
    </CommandPrimitive.Item>
  )
}

function CommandShortcut({ className, ...props }: React.ComponentProps<typeof Kbd>) {
  return <Kbd data-slot="command-shortcut" className={cn("ms-auto", className)} {...props} />
}

export {
  Command,
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
}
