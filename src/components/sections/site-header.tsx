"use client"

import * as React from "react"
import { ChevronRightIcon, MenuIcon, XIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { PotetoMark } from "@/components/templates/poteto-mark"
import { SECTION_COLUMN, type SectionAction } from "@/components/sections/marketing-copy"
import { SITE_LINKS, type SiteHeaderLink, type SiteHeaderMenu, type SiteHeaderPage } from "@/components/sections/site-header-data"

type SiteHeaderProps = Omit<React.ComponentProps<"header">, "children"> & {
  brand?: { name: string; mark?: React.ReactNode; href?: string }
  links?: SiteHeaderLink[]
  /** Set it from the current route. Without it, links to sections on this page follow the scroll. */
  activeHref?: string
  announcement?: { label: string; href?: string; badge?: string } | null
  onAnnouncementDismiss?: () => void
  signIn?: SectionAction | null
  primaryAction?: SectionAction | null
  /** Replaces sign in with this person's avatar. */
  user?: { name: string; href?: string; image?: string } | null
  skipTo?: string | null
  sticky?: boolean
  /** Where the phone menu opens. Defaults to the body, so it covers the viewport. */
  menuContainer?: React.ComponentProps<typeof SheetContent>["container"]
}

const pagesOf = (link: SiteHeaderLink) => ("pages" in link ? link.pages : [link])
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()

// The section under the header is the one that crosses a band a quarter of the way down the screen.
function useSectionInView(links: SiteHeaderLink[], off: boolean) {
  const [active, setActive] = React.useState<string>()
  const hashes = links.flatMap(pagesOf).map((page) => page.href).filter((href) => /^#./.test(href)).join(" ")
  React.useEffect(() => {
    if (off || !hashes) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`
          if (entry.isIntersecting) setActive(href)
          else setActive((current) => (current === href ? undefined : current))
        }
      },
      { rootMargin: "-25% 0px -74% 0px" }
    )
    for (const hash of hashes.split(" ")) {
      const section = document.getElementById(hash.slice(1))
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [hashes, off])
  return off ? undefined : active
}

function AnnouncementBar({ label, href = "#", badge, onDismiss }: { label: string; href?: string; badge?: string; onDismiss: () => void }) {
  return (
    <div className="flex h-10 items-center gap-2 bg-stage px-2 [--card:var(--pt-stage)]">
      <span aria-hidden className="w-8 shrink-0" />
      <a href={href} className="focus-ring group mx-auto flex h-8 min-w-0 items-center gap-2 rounded-full px-2 text-ui font-medium text-ink-64 transition-colors duration-[160ms] hover:text-foreground">
        {badge && <span className="shrink-0 text-foreground">{badge}</span>}
        <span className="truncate">{label}</span>
        <ChevronRightIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
      </a>
      <Button variant="ghost" size="icon-sm" aria-label="Dismiss announcement" onClick={onDismiss} className="mx-0.5 text-ink-3 hover:text-foreground">
        <XIcon />
      </Button>
    </div>
  )
}

function PageLink({ page, active, className, ...props }: { page: SiteHeaderPage; active: boolean } & Omit<React.ComponentProps<typeof NavigationMenuLink>, "className"> & { className?: string }) {
  return (
    <NavigationMenuLink href={page.href} active={active} className={cn("items-start gap-3 rounded-md", className)} {...props}>
      {page.icon && <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-sm bg-wash text-foreground [&_svg]:size-4 [&_svg]:text-foreground">{page.icon}</span>}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium">{page.label}</span>
        {page.description && <span className="text-caption font-normal text-pretty text-muted-foreground">{page.description}</span>}
      </span>
    </NavigationMenuLink>
  )
}

function MenuPanel({ menu, active }: { menu: SiteHeaderMenu; active?: string }) {
  const wide = menu.pages.length > 3
  return (
    <div className={cn("flex", menu.feature ? "w-[720px]" : wide ? "w-[520px]" : "w-[300px]")}>
      <ul className={cn("grid min-w-0 flex-1 content-start gap-0.5", wide && "grid-cols-2")}>
        {menu.pages.map((page) => (
          <li key={page.label}>
            <PageLink page={page} active={page.href === active} />
          </li>
        ))}
      </ul>
      {menu.feature && (
        <NavigationMenuLink href={menu.feature.href} className="ms-1.5 w-60 shrink-0 flex-col items-stretch gap-3 rounded-md bg-wash-faint p-3 [&_svg_svg]:size-6! [&_svg_svg]:text-inherit!">
          {menu.feature.media && <span inert className="block">{menu.feature.media}</span>}
          <span className="mt-auto flex flex-col gap-0.5 px-0.5">
            <span className="font-medium">{menu.feature.label}</span>
            {menu.feature.description && <span className="text-caption font-normal text-pretty text-muted-foreground">{menu.feature.description}</span>}
          </span>
        </NavigationMenuLink>
      )}
    </div>
  )
}

const ROW = "focus-ring flex min-h-11 items-center rounded-md px-4 text-title font-medium transition-colors duration-[160ms] hover:bg-wash aria-[current]:bg-wash"

function PhoneMenu({ links, active, actions, container }: { links: SiteHeaderLink[]; active?: string; actions: React.ReactNode; container: SiteHeaderProps["menuContainer"] }) {
  const [open, setOpen] = React.useState(false)
  // A link to a section on this page does not unload it, so the menu has to close itself.
  const close = () => setOpen(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" className="-me-2 @3xl:hidden" />}>
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent container={container}>
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Menu" className="flex flex-col gap-0.5 px-2">
          {links.map((link) =>
            "pages" in link ? (
              <Accordion key={link.label} defaultValue={link.pages.some((page) => page.href === active) ? [link.label] : []}>
                <AccordionItem value={link.label}>
                  <AccordionTrigger className="min-h-11 text-title">{link.label}</AccordionTrigger>
                  <AccordionContent className="px-0 pb-2 [&_a]:no-underline">
                    <ul className="flex flex-col">
                      {link.pages.map((page) => (
                        <li key={page.label}>
                          <a href={page.href} onClick={close} aria-current={page.href === active ? "true" : undefined} className={cn(ROW, "text-label font-normal text-ink-64 hover:text-foreground aria-[current]:text-foreground")}>
                            {page.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ) : (
              <a key={link.label} href={link.href} onClick={close} aria-current={link.href === active ? "true" : undefined} className={ROW}>
                {link.label}
              </a>
            )
          )}
        </nav>
        <SheetFooter onClick={close}>{actions}</SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function ActionButton({ action, ...props }: { action: SectionAction } & Pick<React.ComponentProps<typeof Button>, "variant" | "size" | "className">) {
  return (
    <Button nativeButton={false} render={<a href={action.href ?? "#"} onClick={action.onClick} />} {...props}>
      {action.label}
    </Button>
  )
}

function SiteHeader({
  brand = { name: "Poteto", mark: <PotetoMark />, href: "#" },
  links = SITE_LINKS,
  activeHref,
  announcement = null,
  onAnnouncementDismiss,
  signIn = { label: "Sign in", href: "#" },
  primaryAction = { label: "Start for free", href: "#" },
  user = null,
  skipTo = "#content",
  sticky = true,
  menuContainer,
  className,
  ...props
}: SiteHeaderProps) {
  const sentinel = React.useRef<HTMLSpanElement>(null)
  const home = React.useRef<HTMLAnchorElement>(null)
  const [scrolled, setScrolled] = React.useState(false)
  const [dismissed, setDismissed] = React.useState<string>()
  // Keeps the last text while the bar folds, so it never empties before it closes.
  const [last, setLast] = React.useState(announcement)
  if (announcement && announcement !== last) setLast(announcement)
  const barOpen = !!announcement && dismissed !== announcement.label
  const seen = useSectionInView(links, activeHref !== undefined)
  const active = activeHref ?? seen

  React.useEffect(() => {
    const mark = sentinel.current
    if (!sticky || !mark) return
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) + 1))
    observer.observe(mark)
    return () => observer.disconnect()
  }, [sticky])

  const dismiss = () => {
    setDismissed(announcement?.label)
    home.current?.focus({ preventScroll: true })
    onAnnouncementDismiss?.()
  }

  const account = user && (
    <a href={user.href ?? "#"} aria-label={`Account, ${user.name}`} className="focus-ring press hit-area rounded-full">
      <Avatar>
        {user.image && <AvatarImage src={user.image} alt="" />}
        <AvatarFallback>{initials(user.name)}</AvatarFallback>
      </Avatar>
    </a>
  )

  return (
    <>
      {/* Marks the header's resting place: once it leaves the top, the page has scrolled. */}
      <div aria-hidden className="pointer-events-none relative h-0">
        <span ref={sentinel} className="absolute h-1 w-px" />
      </div>
      <header
        data-slot="site-header"
        data-scrolled={scrolled || undefined}
        className={cn(
          "@container z-40 w-full bg-background text-foreground transition-[top,background-color,box-shadow] duration-[260ms] ease-out-soft [--card:var(--background)] motion-reduce:transition-none",
          // The bar scrolls away with the page and the row below it stays. Focus inside the bar brings it back.
          sticky && "sticky",
          sticky && (barOpen ? "-top-10 focus-within:top-0" : "top-0"),
          scrolled && "glass shadow-[0_1px_0_var(--border)]",
          className
        )}
        {...props}
      >
        {skipTo && (
          <a
            href={skipTo}
            className="absolute top-2 left-2 z-10 flex h-9 -translate-y-20 items-center rounded-full bg-primary px-4 text-label font-medium text-primary-foreground outline-none [--ring:var(--pt-signal)] focus:translate-y-0 focus-visible:shadow-focus"
          >
            Skip to content
          </a>
        )}
        <div
          inert={!barOpen}
          className={cn("grid transition-[grid-template-rows] duration-[260ms] ease-out-soft motion-reduce:transition-none", barOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
        >
          <div className="min-h-0 overflow-hidden">{last && <AnnouncementBar {...last} onDismiss={dismiss} />}</div>
        </div>

        <div className={cn(SECTION_COLUMN, "flex h-16 items-center gap-6")}>
          <a ref={home} href={brand.href ?? "#"} className="focus-ring -mx-1 flex h-9 shrink-0 items-center gap-1.5 rounded-full px-1 font-display text-title font-semibold">
            {brand.mark}
            {brand.name}
          </a>

          <NavigationMenu aria-label="Main" className="hidden max-w-none justify-start @3xl:flex">
            <NavigationMenuList className="justify-start">
              {links.map((link) => {
                const current = pagesOf(link).some((page) => page.href === active)
                return (
                  <NavigationMenuItem key={link.label}>
                    {"pages" in link ? (
                      <>
                        <NavigationMenuTrigger className={cn(current && "text-foreground")}>{link.label}</NavigationMenuTrigger>
                        <NavigationMenuContent>
                          <MenuPanel menu={link} active={active} />
                        </NavigationMenuContent>
                      </>
                    ) : (
                      <NavigationMenuLink href={link.href} active={current} className={cn(navigationMenuTriggerStyle(), "focus:bg-transparent data-active:bg-wash data-active:text-foreground")}>
                        {link.label}
                      </NavigationMenuLink>
                    )}
                  </NavigationMenuItem>
                )
              })}
            </NavigationMenuList>
          </NavigationMenu>

          <div className="ms-auto flex shrink-0 items-center gap-2">
            {!user && signIn && <ActionButton action={signIn} variant="ghost" className="hidden text-ink-64 hover:text-foreground @3xl:inline-flex" />}
            {primaryAction && <ActionButton action={primaryAction} className="hidden @xs:inline-flex" />}
            {account}
            {(links.length > 0 || primaryAction || (!user && signIn)) && (
              <PhoneMenu
                links={links}
                active={active}
                container={menuContainer}
                actions={
                  <>
                    {primaryAction && <ActionButton action={primaryAction} size="lg" />}
                    {!user && signIn && <ActionButton action={signIn} size="lg" variant="secondary" />}
                  </>
                }
              />
            )}
          </div>
        </div>
      </header>
    </>
  )
}

export { SiteHeader, SITE_LINKS }
export type { SiteHeaderProps, SiteHeaderLink, SiteHeaderMenu, SiteHeaderPage }
