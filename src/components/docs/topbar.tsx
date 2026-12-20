"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Fragment, useState } from "react"
import { useTheme } from "next-themes"
import { ChevronRightIcon, MenuIcon, MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { GUIDES } from "./guides"
import { SearchIconButton } from "./search"
import { Logo, SidebarNav, type SidebarGroup } from "./sidebar"

type Crumb = { title: string; href?: string }

function trail(pathname: string, groups: SidebarGroup[]): Crumb[] {
  const [section, slug] = pathname.split("/").filter(Boolean)
  if (section === "docs") {
    const guide = GUIDES.find((entry) => entry.href === pathname)
    return [{ title: "Getting started", href: GUIDES[0].href }, ...(guide ? [{ title: guide.title }] : [])]
  }
  if (section === "components") {
    const group = groups.find((entry) => entry.items.some((item) => item.name === slug))
    const item = group?.items.find((entry) => entry.name === slug)
    if (!group || !item) return [{ title: "Components" }]
    return [{ title: group.title, href: `/components#${group.tier}` }, { title: item.title }]
  }
  return []
}

export function DocsTopbar({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [menu, setMenu] = useState(false)
  const crumbs = trail(pathname, groups)

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-1 bg-background/80 px-4 backdrop-blur-md md:px-8">
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetTrigger render={<Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open navigation" />}>
          <MenuIcon />
        </SheetTrigger>
        <SheetContent side="left" className="gap-3 bg-stage p-3 sm:max-w-[300px]">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-11 items-center pl-1">
            <Logo onNavigate={() => setMenu(false)} />
          </div>
          <SidebarNav groups={groups} onNavigate={() => setMenu(false)} />
        </SheetContent>
      </Sheet>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-ui text-muted-foreground">
        <Link href="/" className={crumbs.length ? "hidden whitespace-nowrap transition-colors duration-[160ms] hover:text-foreground sm:inline" : "text-foreground"}>
          Poteto UI
        </Link>
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          return (
            <Fragment key={crumb.title}>
              <ChevronRightIcon aria-hidden className="hidden size-3.5 shrink-0 sm:block" />
              {last || !crumb.href ? (
                <span aria-current={last ? "page" : undefined} className={last ? "truncate text-foreground" : "hidden whitespace-nowrap sm:inline"}>
                  {crumb.title}
                </span>
              ) : (
                <Link href={crumb.href} className="hidden whitespace-nowrap transition-colors duration-[160ms] hover:text-foreground sm:inline">
                  {crumb.title}
                </Link>
              )}
            </Fragment>
          )
        })}
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <div className="lg:hidden">
          <SearchIconButton />
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <SunIcon className="hidden dark:block" />
          <MoonIcon className="dark:hidden" />
        </Button>
        <Button variant="outline" nativeButton={false} render={<a href="https://github.com/justmalhar" />}>
          GitHub
        </Button>
      </div>
    </header>
  )
}
