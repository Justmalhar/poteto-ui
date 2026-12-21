"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative isolate inline-flex w-fit items-center justify-center text-ink-64 data-vertical:h-fit data-vertical:flex-col data-vertical:items-stretch",
  {
    variants: {
      variant: {
        default: "rounded-full bg-wash p-1 data-horizontal:h-9 data-vertical:rounded-lg",
        line: "gap-4 bg-transparent data-horizontal:h-9 data-vertical:gap-1 data-vertical:pr-3",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={cn(
          "pointer-events-none absolute -z-10 transition-[left,top,width,height] duration-[260ms] ease-out-soft motion-reduce:transition-none",
          variant === "line"
            ? "bg-foreground group-data-horizontal/tabs-list:bottom-0 group-data-horizontal/tabs-list:left-(--active-tab-left) group-data-horizontal/tabs-list:h-0.5 group-data-horizontal/tabs-list:w-(--active-tab-width) group-data-horizontal/tabs-list:rounded-full group-data-vertical/tabs-list:top-(--active-tab-top) group-data-vertical/tabs-list:right-0 group-data-vertical/tabs-list:h-(--active-tab-height) group-data-vertical/tabs-list:w-0.5 group-data-vertical/tabs-list:rounded-full"
            : "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-full bg-card shadow-ring group-data-vertical/tabs-list:rounded-md"
        )}
      />
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-ui font-medium whitespace-nowrap outline-none select-none transition-[color,box-shadow,scale] duration-[160ms] ease-out-soft hover:text-foreground focus-visible:shadow-focus motion-safe:active:not-disabled:not-aria-disabled:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:text-foreground has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 data-vertical:h-8 data-vertical:flex-none data-vertical:w-full data-vertical:justify-start data-vertical:rounded-md [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:rounded-sm group-data-[variant=line]/tabs-list:px-0.5 motion-safe:group-data-[variant=line]/tabs-list:active:scale-100",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-ui outline-none focus-visible:shadow-focus", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
