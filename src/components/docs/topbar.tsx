"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { useTheme } from "next-themes"
import { ChevronRightIcon, MenuIcon, MoonIcon, SunIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SidebarNav, type SidebarGroup } from "./sidebar"

export function DocsTopbar({ groups }: { groups: SidebarGroup[] }) {
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  const [menu, setMenu] = useState(false)
  const slug = pathname.split("/")[2]
  const current = groups.flatMap((group) => group.items).find((item) => item.name === slug)

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 bg-background/80 px-4 backdrop-blur-md md:px-8">
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation" onClick={() => setMenu(true)}>
          <MenuIcon />
        </Button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-ui text-muted-foreground">
          <Link href="/components" className="hidden whitespace-nowrap hover:text-foreground sm:inline">Poteto UI</Link>
          <ChevronRightIcon className="hidden size-3.5 shrink-0 sm:block" />
          <Link href="/components" className={current ? "hidden hover:text-foreground sm:inline" : "text-foreground"}>Components</Link>
          {current && (
            <>
              <ChevronRightIcon className="hidden size-3.5 shrink-0 sm:block" />
              <span className="truncate text-foreground">{current.title}</span>
            </>
          )}
        </nav>
        <div className="ml-auto flex items-center gap-2">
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
      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/30" onClick={() => setMenu(false)} />
          <div className="absolute inset-x-2 bottom-2 top-16 overflow-y-auto rounded-xl bg-stage p-4 shadow-float">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-title font-semibold">Poteto UI</span>
              <Button variant="ghost" size="icon-sm" aria-label="Close navigation" onClick={() => setMenu(false)}>
                <XIcon />
              </Button>
            </div>
            <SidebarNav groups={groups} onNavigate={() => setMenu(false)} />
          </div>
        </div>
      )}
    </>
  )
}
