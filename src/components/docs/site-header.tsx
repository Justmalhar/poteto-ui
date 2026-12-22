"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { MenuIcon, MoonIcon, SunIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { GITHUB_URL } from "@/app/_brand/site"
import { GitHubMark } from "@/components/landing/github-mark"
import { cn } from "@/lib/utils"
import { Logo } from "./logo"
import { MegaMenu } from "./mega-menu"
import type { SidebarGroup } from "./nav"
import { SearchButton, SearchIconButton } from "./search"
import { SidebarNav } from "./sidebar"
import { SkipLink } from "./skip-link"
import { useThemeFlip } from "./use-theme-flip"

const BAR = 56
const ICON = "pointer-coarse:size-11"

type SiteHeaderProps = {
  groups: SidebarGroup[]
  variant: "docs" | "landing"
}

// True once content runs under the bar. A page that opens on a [data-hero] scene keeps the bar clear
// until the scene has passed it.
function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const hero = document.querySelector("[data-hero]")
    if (hero) {
      const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), { rootMargin: `-${BAR}px 0px 0px` })
      observer.observe(hero)
      return () => observer.disconnect()
    }
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])
  return scrolled
}

// The one top bar of the site. From lg it shows the mega menu; below it, a menu button opens the
// sidebar in a sheet. Clear at rest, it takes the glass recipe and a hairline once content
// scrolls under it (DESIGN.md 5.2). The glass is tinted with the page, not the card, so the bar
// does not change tone in dark mode.
export function SiteHeader({ groups, variant }: SiteHeaderProps) {
  const flip = useThemeFlip()
  const pathname = usePathname()
  const [menu, setMenu] = useState(false)
  const scrolled = useScrolled()
  const docs = variant === "docs"
  const close = () => setMenu(false)

  return (
    <>
      {!docs && <SkipLink />}
      <header
        data-landing={!docs || undefined}
        data-scrolled={scrolled || undefined}
        className={cn(
          "sticky top-0 z-40 [--card:var(--background)] transition-[background-color,box-shadow] duration-[220ms] ease-out-soft motion-reduce:transition-none",
          scrolled ? "glass shadow-[0_1px_0_var(--border)]" : "bg-background"
        )}
      >
        <div className={cn("mx-auto flex h-14 w-full items-center gap-1 px-3 pointer-coarse:gap-0", docs ? "md:px-6" : "max-w-[1392px] md:px-10")}>
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className={cn("lg:hidden", ICON)} aria-label="Open navigation" />}>
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="left" className="gap-2 bg-stage p-0 pt-2 sm:max-w-[320px] pointer-coarse:**:data-[slot=sheet-close]:after:min-w-11">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <div className="flex h-11 items-center px-4">
                <Logo onNavigate={close} />
              </div>
              <SidebarNav groups={groups} onNavigate={close} />
              <a
                href={GITHUB_URL}
                className="focus-ring mx-4 mb-3 flex min-h-11 items-center gap-2.5 rounded-sm px-3 text-label font-medium text-ink-64 transition-colors duration-[160ms] hover:bg-wash hover:text-foreground"
              >
                <GitHubMark className="size-4" />
                GitHub
              </a>
            </SheetContent>
          </Sheet>
          <div className={cn(docs && "lg:hidden")}>
            <Logo />
          </div>
          <div className={cn("hidden lg:flex", !docs && "ml-auto")}>
            <MegaMenu groups={groups} />
          </div>
          <div className="ml-auto flex items-center gap-1 pointer-coarse:gap-0">
            <SearchButton className="site-search mr-1 hidden w-32 bg-wash-faint shadow-ring xl:flex" />
            <Link
              href="/components/icons"
              aria-current={pathname === "/components/icons" ? "page" : undefined}
              className="press focus-ring flex h-9 items-center rounded-full px-2 text-label font-medium hover:bg-wash aria-[current=page]:bg-wash lg:hidden pointer-coarse:h-11"
            >
              Icons
            </Link>
            <div className="xl:hidden">
              <SearchIconButton className={ICON} />
            </div>
            <Button variant="ghost" size="icon" className={ICON} onClick={(event) => flip(event)}>
              <SunIcon className="hidden dark:block" />
              <MoonIcon className="dark:hidden" />
              <span className="sr-only dark:hidden">Switch to dark theme</span>
              <span className="sr-only hidden dark:block">Switch to light theme</span>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className={cn(ICON, "max-[429px]:hidden")}
              aria-label="Poteto UI on GitHub"
              nativeButton={false}
              render={<a href={GITHUB_URL} />}
            >
              <GitHubMark className="size-[18px]" />
            </Button>
            {/* Over the hero it steps back, because the hero has a Get started button of its own. */}
            <Link href="/docs/installation" className={cn(buttonVariants(), "ml-2 hidden xl:inline-flex", !docs && !scrolled && "bg-white/14 hover:bg-white/20")}>
              Get started
            </Link>
          </div>
        </div>
      </header>
    </>
  )
}
