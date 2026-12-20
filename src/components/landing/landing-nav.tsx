"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { MoonIcon, SunIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { SearchButton, SearchIconButton } from "@/components/docs/search"
import { Logo } from "@/components/docs/logo"
import { cn } from "@/lib/utils"
import { GitHubMark } from "./github-mark"
import { useThemeFlip } from "./use-theme-flip"

export const GITHUB = "https://github.com/justmalhar"

const LINKS = [
  { href: "/components", label: "Components" },
  { href: "/docs/introduction", label: "Docs" },
]

// Clear at the top of the page; once content scrolls under it, it takes the glass recipe and a hairline (DESIGN.md 5.2).
export function LandingNav() {
  const flip = useThemeFlip()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  return (
    <header
      data-scrolled={scrolled || undefined}
      className={cn(
        "sticky top-0 z-40 transition-[background-color,box-shadow] duration-[220ms] ease-out-soft",
        scrolled && "glass shadow-[0_1px_0_var(--border)]"
      )}
    >
      <div className="mx-auto flex h-14 w-full max-w-[1264px] items-center gap-1 px-3 md:px-6">
        <Logo />
        <nav aria-label="Main" className="ml-3 hidden items-center sm:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="focus-ring press flex h-9 items-center rounded-full px-3 text-ui font-medium text-ink-64 transition-colors duration-[160ms] hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <SearchButton className="hidden w-52 md:flex" />
          <div className="md:hidden">
            <SearchIconButton />
          </div>
          <Button variant="ghost" size="icon" aria-label="Toggle theme" onClick={(event) => flip(event)}>
            <SunIcon className="hidden dark:block" />
            <MoonIcon className="dark:hidden" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Poteto UI on GitHub" nativeButton={false} render={<a href={GITHUB} />}>
            <GitHubMark className="size-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
