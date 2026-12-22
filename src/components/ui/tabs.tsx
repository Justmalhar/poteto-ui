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
        "group/tabs flex min-w-0 gap-2 data-[orientation=horizontal]:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative isolate inline-flex w-fit max-w-full items-center justify-start text-ink-64 data-[orientation=horizontal]:overflow-x-auto data-[orientation=horizontal]:overflow-y-hidden data-[orientation=horizontal]:scroll-px-1 no-scrollbar data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        default: "rounded-full bg-wash p-1 data-[orientation=horizontal]:h-9 data-[orientation=vertical]:rounded-lg",
        line: "gap-4 bg-transparent data-[orientation=horizontal]:h-9 data-[orientation=horizontal]:px-1 data-[orientation=vertical]:gap-1 data-[orientation=vertical]:pe-3",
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
            ? "bg-foreground group-data-[orientation=horizontal]/tabs-list:bottom-0 group-data-[orientation=horizontal]/tabs-list:left-(--active-tab-left) group-data-[orientation=horizontal]/tabs-list:h-0.5 group-data-[orientation=horizontal]/tabs-list:w-(--active-tab-width) group-data-[orientation=horizontal]/tabs-list:rounded-full group-data-[orientation=vertical]/tabs-list:top-(--active-tab-top) group-data-[orientation=vertical]/tabs-list:end-0 group-data-[orientation=vertical]/tabs-list:h-(--active-tab-height) group-data-[orientation=vertical]/tabs-list:w-0.5 group-data-[orientation=vertical]/tabs-list:rounded-full"
            : "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-full bg-card shadow-ring dark:bg-rule group-data-[orientation=vertical]/tabs-list:rounded-md"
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
        "relative inline-flex h-full flex-1 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-ui font-medium whitespace-nowrap outline-none select-none transition-[color,box-shadow,scale] duration-[160ms] ease-out-soft hover:text-foreground focus-visible:shadow-focus motion-safe:active:not-disabled:not-aria-disabled:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:text-foreground has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5 data-[orientation=vertical]:h-8 data-[orientation=vertical]:flex-none data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-[orientation=vertical]:rounded-md [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=line]/tabs-list:rounded-sm group-data-[variant=line]/tabs-list:data-[orientation=horizontal]:h-[calc(100%-0.5rem)] group-data-[variant=line]/tabs-list:px-0.5 motion-safe:group-data-[variant=line]/tabs-list:active:scale-100",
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
      className={cn("min-w-0 flex-1 rounded-sm text-ui outline-none focus-visible:shadow-focus", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
