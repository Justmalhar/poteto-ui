import * as React from "react"
import { PotetoMark } from "@/components/templates/poteto-mark"
import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { FooterNewsletter, ThemeToggle, type NewsletterProps } from "@/components/sections/site-footer-controls"
import { SECTION_COLUMN } from "@/components/sections/marketing-copy"

type FooterLink = { label: string; href: string; badge?: string }
type FooterColumn = { title: string; links: FooterLink[] }
type FooterBrand = { name: string; mark?: React.ReactNode; href?: string }
type FooterStatus = { label: string; href?: string; tone?: "ok" | "warn" | "down" }

type SiteFooterProps = React.ComponentProps<"footer"> & {
  brand?: FooterBrand
  tagline?: React.ReactNode
  columns?: FooterColumn[]
  newsletter?: boolean | NewsletterProps
  themeToggle?: boolean
  status?: FooterStatus | null
  legal?: React.ReactNode
  legalLinks?: FooterLink[]
  wordmark?: boolean
}

const COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    links: [
      { label: "Assistant", href: "#" },
      { label: "Agents", href: "#", badge: "New" },
      { label: "Integrations", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "Changelog", href: "#" },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: "#" },
      { label: "API reference", href: "#" },
      { label: "SDKs", href: "#" },
      { label: "Status", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Customers", href: "#" },
      { label: "Press kit", href: "#" },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Security", href: "#" },
      { label: "Privacy", href: "#" },
      { label: "Data processing", href: "#" },
      { label: "Responsible AI", href: "#" },
    ],
  },
]

const LEGAL_LINKS: FooterLink[] = [
  { label: "Terms", href: "#" },
  { label: "Privacy", href: "#" },
  { label: "Cookies", href: "#" },
]

const TONE = { ok: "bg-ok", warn: "bg-warn", down: "bg-destructive" } as const

function FooterLinkItem({ link }: { link: FooterLink }) {
  return (
    <a
      href={link.href}
      className="focus-ring inline-flex items-center gap-2 rounded-xs text-ui font-normal text-ink-64 transition-colors duration-[160ms] hover:text-foreground"
    >
      {link.label}
      {link.badge && <span className="flex h-[18px] items-center rounded-full bg-wash px-1.5 text-meta font-medium text-foreground">{link.badge}</span>}
    </a>
  )
}

function LinkList({ links, className }: { links: FooterLink[]; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-2.5", className)}>
      {links.map((link) => (
        <li key={link.label}>
          <FooterLinkItem link={link} />
        </li>
      ))}
    </ul>
  )
}

function SiteFooter({
  brand = { name: "Poteto", mark: <PotetoMark />, href: "#" },
  tagline = "The assistant that shows its work. Made for teams who check the sources.",
  columns = COLUMNS,
  newsletter = true,
  themeToggle = true,
  status = { label: "All systems normal", href: "#", tone: "ok" },
  legal = "© 2026 Poteto Labs, Inc.",
  legalLinks = LEGAL_LINKS,
  wordmark = false,
  className,
  ...props
}: SiteFooterProps) {
  return (
    <footer data-slot="site-footer" className={cn("@container w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      <div className={cn(SECTION_COLUMN, "pt-12 pb-8 @3xl:pt-16")}>
        <div className="flex flex-col gap-10 @4xl:flex-row @4xl:justify-between @4xl:gap-16">
          <div className="flex max-w-sm flex-col gap-5">
            <a href={brand.href ?? "#"} className="focus-ring -mx-1 flex h-9 w-fit items-center gap-1.5 rounded-full px-1 font-display text-title font-semibold">
              {brand.mark}
              {brand.name}
            </a>
            {tagline && <p className="text-ui font-normal text-pretty text-muted-foreground">{tagline}</p>}
            {newsletter && <FooterNewsletter {...(typeof newsletter === "object" ? newsletter : {})} className="mt-2" />}
          </div>

          {columns.length > 0 && (
            <nav aria-label="Footer" className="min-w-0 @4xl:flex-1 @4xl:max-w-2xl">
              {/* Narrow containers fold each column into a disclosure; wide ones show every link. */}
              <Accordion multiple className="-mx-4 w-auto @2xl:hidden">
                {columns.map((column) => (
                  <AccordionItem key={column.title} value={column.title}>
                    <AccordionTrigger>{column.title}</AccordionTrigger>
                    <AccordionContent className="[&_a]:no-underline">
                      <LinkList links={column.links} className="pt-1" />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              <div
                className="hidden gap-8 @2xl:grid @4xl:pt-2.5"
                style={{ gridTemplateColumns: `repeat(${Math.min(columns.length, 4)}, minmax(0, 1fr))` }}
              >
                {columns.map((column) => (
                  <div key={column.title} className="flex flex-col gap-3">
                    <h3 className="text-caption font-medium text-muted-foreground">{column.title}</h3>
                    <LinkList links={column.links} />
                  </div>
                ))}
              </div>
            </nav>
          )}
        </div>

        <div className="mt-12 flex flex-col gap-5 pt-6 shadow-[0_-1px_0_var(--border)] @3xl:flex-row @3xl:items-center @3xl:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legal && <p className="text-caption text-muted-foreground">{legal}</p>}
            {legalLinks.length > 0 && (
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
                {legalLinks.map((link) => (
                  <li key={link.label} className="flex">
                    <a href={link.href} className="focus-ring rounded-xs text-caption text-muted-foreground transition-colors duration-[160ms] hover:text-foreground">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex items-center justify-between gap-4 @3xl:justify-end">
            {status && (
              <a
                href={status.href ?? "#"}
                className="focus-ring -ms-1 flex h-7 items-center gap-2 rounded-full px-1 text-caption font-medium text-ink-64 transition-colors duration-[160ms] hover:text-foreground"
              >
                <span aria-hidden className={cn("size-2 rounded-full", TONE[status.tone ?? "ok"])} />
                {status.label}
              </a>
            )}
            {themeToggle && <ThemeToggle />}
          </div>
        </div>
      </div>
      {wordmark && (
        <p
          aria-hidden
          className="pointer-events-none -mt-2 pe-[0.06em] text-center font-display text-[28cqi]/[0.8] font-semibold tracking-[-0.06em] text-wash-on select-none [mask-image:linear-gradient(to_bottom,black_40%,transparent)]"
        >
          {brand.name}
        </p>
      )}
    </footer>
  )
}

export { SiteFooter, COLUMNS as FOOTER_COLUMNS }
export type { SiteFooterProps, FooterColumn, FooterLink, FooterBrand, FooterStatus }
