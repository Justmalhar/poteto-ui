"use client"

import * as React from "react"
import { MenuIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"

type DashboardShellVariant = "flat" | "inset"
type DashboardSidebarPlacement = "docked" | "sheet"

type DashboardShellContextValue = {
  root: HTMLDivElement | null
  variant: DashboardShellVariant
  navOpen: boolean
  setNavOpen: (open: boolean) => void
}

const DashboardShellContext = React.createContext<DashboardShellContextValue | null>(null)
// Tells the sidebar whether it is the docked copy or the copy inside the phone sheet.
const DashboardSidebarPlacementContext = React.createContext<DashboardSidebarPlacement>("docked")

/** The shell context, or null outside a DashboardShell. */
function useDashboardShell() {
  return React.useContext(DashboardShellContext)
}

/** The shell's root element: pass it as `container` to a sheet or dialog so it opens inside the frame. */
function useDashboardRoot() {
  return React.useContext(DashboardShellContext)?.root ?? null
}

function useDashboardSidebarPlacement() {
  return React.useContext(DashboardSidebarPlacementContext)
}

type DashboardShellProps = React.ComponentProps<"div"> & {
  /** Navigation, docked from the 3xl container width up and in a left sheet below it. */
  sidebar?: React.ReactNode
  /** flat puts the content flush beside the sidebar; inset lifts it onto a rounded slab over the stage. */
  variant?: DashboardShellVariant
  /** Accessible name of the phone navigation sheet. */
  sidebarLabel?: string
}

function DashboardShell({
  sidebar,
  variant = "flat",
  sidebarLabel = "Navigation",
  className, children, ...props }: DashboardShellProps) {
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  const [navOpen, setNavOpen] = React.useState(false)
  const value = React.useMemo(() => ({ root, variant, navOpen, setNavOpen }), [root, variant, navOpen])
  const inset = variant === "inset"

  return (
    <DashboardShellContext.Provider value={value}>
      <div
        ref={setRoot}
        data-slot="dashboard-shell"
        data-variant={variant}
        className={cn(
          "@container/shell relative flex h-full min-h-0 w-full overflow-hidden",
          inset ? "bg-stage" : "bg-background",
          className,
        )}
        {...props}
      >
        {sidebar && (
          <aside
            data-slot="dashboard-shell-sidebar"
            className={cn(
              "hidden min-h-0 shrink-0 @2xl/shell:flex",
              // Wash fills mix against --card, so on the grey stage they mix against the stage instead.
              inset ? "[--card:var(--pt-stage)]" : "shadow-[inset_-1px_0_0_var(--border)]",
            )}
          >
            {sidebar}
          </aside>
        )}
        {sidebar && (
          <Sheet open={navOpen} onOpenChange={setNavOpen}>
            <SheetContent
              container={root}
              side="left"
              showCloseButton={false}
              className="gap-0 overflow-hidden p-0 data-[side=left]:w-72 data-[side=left]:max-w-[calc(100%-1rem)]"
            >
              <SheetHeader className="sr-only">
                <SheetTitle>{sidebarLabel}</SheetTitle>
                <SheetDescription>Move between dashboard sections.</SheetDescription>
              </SheetHeader>
              <DashboardSidebarPlacementContext.Provider value="sheet">{sidebar}</DashboardSidebarPlacementContext.Provider>
            </SheetContent>
          </Sheet>
        )}
        <div
          data-slot="dashboard-shell-frame"
          className={cn(
            "flex min-w-0 flex-1 flex-col",
            inset && "@2xl/shell:my-2 @2xl/shell:mr-2 @2xl/shell:overflow-hidden @2xl/shell:rounded-lg @2xl/shell:bg-card @2xl/shell:shadow-ring",
          )}
        >
          {children}
        </div>
      </div>
    </DashboardShellContext.Provider>
  )
}

type DashboardCrumb = { label: string; href?: string }

type DashboardShellHeaderProps = React.ComponentProps<"header"> & {
  /** Trail to the current page; the last crumb is the page. Middle crumbs hide at narrow widths. */
  crumbs?: (string | DashboardCrumb)[]
  /** Controls at the right end, such as a search button or a user menu. */
  actions?: React.ReactNode
}

function DashboardShellHeader({ crumbs = [], actions, className, children, ...props }: DashboardShellHeaderProps) {
  const shell = useDashboardShell()
  const items = crumbs.map((c) => (typeof c === "string" ? { label: c } : c))
  const last = items.length - 1

  return (
    <header
      data-slot="dashboard-shell-header"
      className={cn("flex h-12 shrink-0 items-center gap-1 px-2 shadow-[inset_0_-1px_0_var(--border)] @md/shell:px-4", shell?.variant === "inset" && "bg-background @2xl/shell:bg-transparent", className)}
      {...props}
    >
      {shell && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Open navigation"
          aria-expanded={shell.navOpen}
          onClick={() => shell.setNavOpen(true)}
          className="text-ink-3 hover:text-foreground @2xl/shell:hidden"
        >
          <MenuIcon aria-hidden />
        </Button>
      )}
      {items.length > 0 && (
        <Breadcrumb className="min-w-0 flex-1 px-1">
          <BreadcrumbList className="flex-nowrap">
            {items.map((crumb, i) => {
              const middle = i > 0 && i < last
              return (
                <React.Fragment key={`${crumb.label}-${i}`}>
                  {i > 0 && <BreadcrumbSeparator className={middle ? "hidden @md/shell:flex" : "hidden @xs/shell:flex"} />}
                  <BreadcrumbItem className={cn("min-w-0", middle && "hidden @md/shell:inline-flex", i === 0 && last > 0 && "hidden @xs/shell:inline-flex")}>
                    {i === last ? (
                      <BreadcrumbPage className="truncate">{crumb.label}</BreadcrumbPage>
                    ) : crumb.href ? (
                      <BreadcrumbLink href={crumb.href} className="truncate">
                        {crumb.label}
                      </BreadcrumbLink>
                    ) : (
                      <span className="truncate">{crumb.label}</span>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              )
            })}
          </BreadcrumbList>
        </Breadcrumb>
      )}
      {children}
      {actions && <div className="ml-auto flex shrink-0 items-center gap-1.5">{actions}</div>}
    </header>
  )
}

function DashboardShellContent({ className, children, ...props }: React.ComponentProps<"div">) {
  const inset = useDashboardShell()?.variant === "inset"
  return (
    <div
      data-slot="dashboard-shell-content"
      className={cn(
        "min-h-0 flex-1 overflow-y-auto",
        // The inset slab is already a card, so panels and stat cards inside it take a hairline to stay distinct.
        inset ? "bg-stage @2xl/shell:bg-card @2xl/shell:[&_[data-slot=dashboard-panel]]:shadow-ring @2xl/shell:[&_[data-slot=stat-card]]:shadow-ring" : "bg-stage",
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 p-3 @md/shell:p-5">{children}</div>
    </div>
  )
}

type DashboardPageHeaderProps = Omit<React.ComponentProps<"div">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  /** Filters beside the title: a search field, a range toggle or a date range picker. */
  toolbar?: React.ReactNode
  /** Primary actions, placed after the toolbar. */
  actions?: React.ReactNode
}

function DashboardPageHeader({ title, description, toolbar, actions, className, ...props }: DashboardPageHeaderProps) {
  return (
    <div
      data-slot="dashboard-page-header"
      className={cn("flex flex-col gap-3 pb-1 @4xl/shell:flex-row @4xl/shell:items-end @4xl/shell:justify-between", className)}
      {...props}
    >
      <div className="min-w-0">
        <h1 className="text-heading font-medium text-pretty">{title}</h1>
        {description && <p className="mt-1 text-ui text-muted-foreground text-pretty">{description}</p>}
      </div>
      {(toolbar || actions) && (
        <div className="flex flex-wrap items-center gap-2 @4xl/shell:flex-nowrap">
          {toolbar}
          {actions}
        </div>
      )}
    </div>
  )
}

export {
  DashboardShell,
  DashboardShellHeader,
  DashboardShellContent,
  DashboardPageHeader,
  useDashboardShell,
  useDashboardRoot,
  useDashboardSidebarPlacement,
}
export type {
  DashboardShellProps,
  DashboardShellHeaderProps,
  DashboardPageHeaderProps,
  DashboardShellVariant,
  DashboardSidebarPlacement,
  DashboardCrumb,
}
