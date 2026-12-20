"use client"

import * as React from "react"
import { ArrowDownRightIcon, ArrowUpRightIcon, MenuIcon, SearchIcon, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"

type DashboardRange = "24h" | "7d" | "30d"
const RANGES: DashboardRange[] = ["24h", "7d", "30d"]

type DashboardNavItem = { id: string; label: string; icon: LucideIcon }

function DashboardNav({
  items,
  active,
  onSelect,
  workspace,
}: {
  items: DashboardNavItem[]
  active: string
  onSelect: (id: string) => void
  workspace: string
}) {
  return (
    <nav aria-label="Dashboard" className="flex h-full min-h-0 flex-col gap-4 p-3">
      <div className="flex items-center gap-2 px-2 pt-1">
        <span aria-hidden className="flex size-6 items-center justify-center rounded-xs bg-primary text-meta font-medium text-primary-foreground">
          {workspace.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 truncate text-label font-medium">{workspace}</span>
      </div>
      <ul className="flex flex-col gap-0.5">
        {items.map((item) => {
          const Icon = item.icon
          const current = item.id === active
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-current={current ? "page" : undefined}
                onClick={() => onSelect(item.id)}
                className={cn(
                  "press flex h-8 w-full items-center gap-2.5 rounded-full px-3 text-ui font-medium text-muted-foreground outline-none transition-colors duration-[160ms] hover:bg-wash hover:text-foreground focus-visible:shadow-focus motion-reduce:transition-none",
                  current && "bg-wash-on text-foreground hover:bg-wash-on",
                )}
              >
                <Icon aria-hidden className={cn("size-4 shrink-0 text-ink-3", current && "text-foreground")} />
                <span className="truncate">{item.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

type DashboardShellProps = Omit<React.ComponentProps<"div">, "title"> & {
  workspace?: string
  nav: DashboardNavItem[]
  activeNav: string
  crumbs: string[]
  title: React.ReactNode
  description?: React.ReactNode
  range: DashboardRange
  onRangeChange: (range: DashboardRange) => void
  search?: {
    value: string
    onChange: (value: string) => void
    placeholder: string
  }
  actions?: React.ReactNode
  toolbar?: React.ReactNode
}

// The shell root, so sheets opened anywhere inside a dashboard stay inside its frame.
const DashboardRoot = React.createContext<HTMLDivElement | null>(null)

function DashboardShell({
  workspace = "Acme AI",
  nav,
  activeNav,
  crumbs,
  title,
  description,
  range,
  onRangeChange,
  search,
  actions,
  toolbar,
  className,
  children,
  ...props
}: DashboardShellProps) {
  const [current, setCurrent] = React.useState(activeNav)
  const [navOpen, setNavOpen] = React.useState(false)
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  const navigation = (
    <DashboardNav
      items={nav}
      active={current}
      workspace={workspace}
      onSelect={(id) => {
        setCurrent(id)
        setNavOpen(false)
      }}
    />
  )

  return (
    <DashboardRoot.Provider value={root}>
      <div ref={setRoot} className={cn("@container relative flex h-full min-h-0 w-full overflow-hidden bg-background", className)} {...props}>
        <aside className="hidden w-52 shrink-0 shadow-[inset_-1px_0_0_var(--border)] @3xl:block">{navigation}</aside>
        <Sheet open={navOpen} onOpenChange={setNavOpen}>
          <SheetContent
            container={root}
            side="left"
            showCloseButton={false}
            className="gap-0 p-0 data-[side=left]:w-64 data-[side=left]:max-w-[calc(100%-1rem)]"
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation</SheetTitle>
              <SheetDescription>Move between dashboard sections.</SheetDescription>
            </SheetHeader>
            {navigation}
          </SheetContent>
        </Sheet>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-12 shrink-0 items-center gap-1 px-2 shadow-[inset_0_-1px_0_var(--border)] @md:px-4">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open navigation"
              onClick={() => setNavOpen(true)}
              className="text-ink-3 hover:text-foreground @3xl:hidden"
            >
              <MenuIcon aria-hidden />
            </Button>
            <Breadcrumb className="min-w-0 flex-1 px-1">
              <BreadcrumbList className="flex-nowrap">
                {crumbs.map((crumb, i) => (
                  <React.Fragment key={crumb}>
                    {i > 0 && <BreadcrumbSeparator className={i < crumbs.length - 1 ? "hidden @md:flex" : undefined} />}
                    <BreadcrumbItem className={cn("min-w-0", i < crumbs.length - 1 && i > 0 && "hidden @md:inline-flex")}>
                      {i === crumbs.length - 1 ? (
                        <BreadcrumbPage className="truncate">{crumb}</BreadcrumbPage>
                      ) : (
                        <span className="truncate">{crumb}</span>
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
            <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
          </header>
          <main className="min-h-0 flex-1 overflow-y-auto bg-stage">
            <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 p-3 @md:p-5">
              <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-end @2xl:justify-between">
                <div className="min-w-0">
                  <h1 className="text-heading font-medium">{title}</h1>
                  {description && <p className="mt-1 text-ui text-muted-foreground">{description}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2 @2xl:flex-nowrap">
                  {toolbar}
                  {search && (
                    <InputGroup className="h-8 w-auto min-w-40 flex-1 bg-card @2xl:w-48 @2xl:flex-none">
                      <InputGroupAddon>
                        <SearchIcon aria-hidden />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={search.value}
                        onChange={(e) => search.onChange(e.target.value)}
                        placeholder={search.placeholder}
                        aria-label={search.placeholder}
                      />
                    </InputGroup>
                  )}
                  <ToggleGroup
                    aria-label="Date range"
                    value={[range]}
                    onValueChange={(next) => next[0] && onRangeChange(next[0] as DashboardRange)}
                    className="bg-card shadow-ring"
                  >
                    {RANGES.map((r) => (
                      <ToggleGroupItem key={r} value={r} size="sm">
                        {r}
                      </ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                </div>
              </div>
              {children}
            </div>
          </main>
        </div>
      </div>
    </DashboardRoot.Provider>
  )
}

function DashboardPanel({
  title,
  description,
  action,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactNode
}) {
  const id = React.useId()
  return (
    <section aria-labelledby={id} className={cn("flex min-w-0 flex-col gap-3 rounded-lg bg-card p-4 @md:p-5", className)} {...props}>
      <div className="flex min-h-7 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id={id} className="truncate text-label font-medium">
            {title}
          </h2>
          {description && <p className="mt-0.5 text-caption text-muted-foreground">{description}</p>}
        </div>
        {action && <div className="flex shrink-0 items-center gap-1.5">{action}</div>}
      </div>
      {children}
    </section>
  )
}

type KpiFormat = "number" | "compact" | "currency" | "percent" | "ms" | "seconds" | "score"

const FORMATS: Record<KpiFormat, { format?: Intl.NumberFormatOptions; suffix?: string }> = {
  number: { format: { maximumFractionDigits: 0 } },
  compact: { format: { notation: "compact", maximumFractionDigits: 1 } },
  currency: {
    format: {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    },
  },
  percent: {
    format: {
      style: "percent",
      maximumFractionDigits: 1,
      minimumFractionDigits: 1,
    },
  },
  ms: { format: { maximumFractionDigits: 0 }, suffix: "ms" },
  seconds: {
    format: { maximumFractionDigits: 1, minimumFractionDigits: 1 },
    suffix: "s",
  },
  score: { format: { maximumFractionDigits: 2, minimumFractionDigits: 2 } },
}

function DashboardKpi({
  label,
  value,
  format = "number",
  delta,
  lowerIsBetter = false,
}: {
  label: string
  value: number
  format?: KpiFormat
  /** Change against the previous period, as a fraction. */
  delta: number
  lowerIsBetter?: boolean
}) {
  const spec = FORMATS[format]
  const good = lowerIsBetter ? delta <= 0 : delta >= 0
  const Arrow = delta >= 0 ? ArrowUpRightIcon : ArrowDownRightIcon
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-lg bg-card p-4">
      <span className="truncate text-caption text-muted-foreground">{label}</span>
      <span className="flex items-baseline gap-0.5 text-[24px]/[28px] font-medium @5xl:text-figure">
        <NumberTicker value={value} format={spec.format} />
        {spec.suffix && <span className="text-label text-muted-foreground">{spec.suffix}</span>}
      </span>
      <span className="flex items-center gap-1 text-caption text-muted-foreground">
        <Arrow aria-hidden className={cn("size-3.5", good ? "text-ok" : "text-destructive")} />
        <span className="text-foreground tabular-nums">{Math.abs(delta * 100).toFixed(1)}%</span>
        <span className="hidden truncate @xs:inline">vs previous</span>
        <span className="sr-only">{good ? "(better)" : "(worse)"}</span>
      </span>
    </div>
  )
}

function DashboardKpis({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">{children}</div>
}

/** Small deterministic PRNG so sample series look organic but render the same on server and client. */
function seeded(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}

export { DashboardShell, DashboardRoot, DashboardPanel, DashboardKpi, DashboardKpis, RANGES, seeded }
export type { DashboardRange, DashboardNavItem, DashboardShellProps, KpiFormat }
