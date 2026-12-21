"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { MenuIcon, MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { GitHubMark } from "@/components/landing/github-mark"
import { cn } from "@/lib/utils"
import { Logo, PotetoMark } from "./logo"
import { MegaMenu } from "./mega-menu"
import type { SidebarGroup } from "./nav"
import { SearchButton, SearchIconButton } from "./search"
import { SidebarNav } from "./sidebar"
import { useThemeFlip } from "./use-theme-flip"

export const GITHUB = "https://github.com/Justmalhar/poteto-ui"

type SiteHeaderProps = {
  groups: SidebarGroup[]
  // docs: sits beside the sidebar, so the logo and search live there from lg. landing: carries both itself.
  variant: "docs" | "landing"
}

// The one top bar of the site. From lg it shows the mega menu; below it, a menu button opens the
// sidebar's tree in a sheet. Clear at rest, it takes the glass recipe and a hairline once content
// scrolls under it (DESIGN.md 5.2).
export function SiteHeader({ groups, variant }: SiteHeaderProps) {
  const pathname = usePathname()
  const flip = useThemeFlip()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const docs = variant === "docs"

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  return (
    <header
      data-landing={!docs || undefined}
      data-scrolled={scrolled || undefined}
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow] duration-[220ms] ease-out-soft motion-reduce:transition-none",
        scrolled ? "glass shadow-[0_1px_0_var(--border)]" : "bg-background"
      )}
    >
      <div className={cn("mx-auto flex h-14 w-full items-center gap-1 px-3", docs ? "md:px-6" : "max-w-[1392px] md:px-10")}>
        <Sheet open={menu} onOpenChange={setMenu}>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" />}>
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="left" className="gap-2 bg-stage p-0 pt-3 sm:max-w-[320px]">
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div className="flex h-11 items-center px-4">
              <Logo onNavigate={() => setMenu(false)} />
            </div>
            <SidebarNav groups={groups} onNavigate={() => setMenu(false)} />
          </SheetContent>
        </Sheet>
        <Link href="/" aria-label="Poteto UI" className="focus-ring grid size-9 place-items-center rounded-full min-[380px]:hidden">
          <PotetoMark className="size-8 text-signal" />
        </Link>
        <div className={cn("hidden min-[380px]:block", docs && "lg:hidden")}>
          <Logo />
        </div>
        <div className={cn("hidden lg:flex", !docs && "ml-auto")}>
          <MegaMenu groups={groups} />
        </div>
        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/components/icons"
            aria-current={pathname === "/components/icons" ? "page" : undefined}
            className="press focus-ring flex h-9 items-center rounded-full px-2 text-label font-medium hover:bg-wash aria-[current=page]:bg-wash lg:hidden"
          >
            Icons
          </Link>
          {!docs && <SearchButton className="site-search mr-2 hidden w-44 bg-wash-faint shadow-ring xl:flex" />}
          <div className={cn(docs ? "lg:hidden" : "xl:hidden")}>
            <SearchIconButton />
          </div>
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={(event) => flip(event)}>
            <SunIcon className="hidden dark:block" />
            <MoonIcon className="dark:hidden" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Poteto UI on GitHub" nativeButton={false} render={<a href={GITHUB} />}>
            <GitHubMark className="size-[18px]" />
          </Button>
        </div>
      </div>
    </header>
  )
}
