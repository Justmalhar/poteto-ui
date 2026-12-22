"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { BookOpenIcon, SearchIcon, ShapesIcon } from "lucide-react"
import { CommandDialog, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { GUIDES } from "./guides"
import type { Release } from "@/catalog/types"

// The minimal shape search needs; the sidebar's groups carry more and fit it.
type SearchGroup = { tier: string; title: string; items: { name: string; title: string; description: string; release: Release; category: string }[] }

const OpenSearch = createContext<() => void>(() => {})
const Groups = createContext<SearchGroup[]>([])

// What the nav already knows about a page, for the moment between a click and the page's own content.
export function useNavEntry(name: string) {
  const group = useContext(Groups).find((entry) => entry.items.some((item) => item.name === name))
  const item = group?.items.find((entry) => entry.name === name)
  return group && item && { section: group.title, title: item.title }
}

// Substring match on the title first, then on the other keywords, so "tool" finds Tool call, not Color.
// Hyphens read as spaces, so "tool-call" also finds Tool call.
const normalise = (text: string) => text.toLowerCase().replace(/-/g, " ")

function filter(value: string, search: string, keywords: string[] = []) {
  const query = normalise(search.trim())
  const [title = normalise(value), ...rest] = keywords.map(normalise)
  if (title.startsWith(query)) return 1
  if (title.includes(query)) return 0.8
  return rest.some((keyword) => keyword.includes(query)) ? 0.4 : 0
}

export function SearchProvider({ groups, children }: { groups: SearchGroup[]; children: ReactNode }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return
      const target = event.target
      if (event.key === "/" && !event.altKey && !event.ctrlKey && !event.metaKey) {
        if (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role=textbox], [role=dialog]"))) return
        event.preventDefault()
        setOpen(true)
      } else if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])

  // Load the highlighted result once typing pauses, so Enter paints at once.
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined)
  const warm = (value: string) => {
    clearTimeout(settle.current)
    if (value) settle.current = setTimeout(() => router.prefetch(value.startsWith("/") ? value : `/components/${value}`, { kind: "full" }), 150)
  }

  const go = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <OpenSearch.Provider value={() => setOpen(true)}>
      <Groups.Provider value={groups}>{children}</Groups.Provider>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search the docs" description="Find a page or a component" className="top-4 sm:top-1/4 sm:max-w-xl">
        <Command loop filter={filter} onValueChange={warm}>
          <CommandInput placeholder="Search components and guides" />
          <CommandList className="max-h-[min(420px,60dvh)]">
            <CommandEmpty>Nothing matches that search.</CommandEmpty>
            <CommandGroup heading="Getting started">
              {GUIDES.map((guide) => (
                <CommandItem key={guide.href} value={guide.href} keywords={[guide.title, guide.description]} onSelect={() => go(guide.href)}>
                  <BookOpenIcon />
                  {guide.title}
                </CommandItem>
              ))}
              <CommandItem value="/components" keywords={["All components", "index gallery"]} onSelect={() => go("/components")}>
                <ShapesIcon />
                All components
              </CommandItem>
            </CommandGroup>
            {groups.map((group) => (
              <CommandGroup key={group.tier} heading={group.title}>
                {group.items.map((item) => (
                  <CommandItem
                    key={item.name}
                    value={item.name}
                    keywords={[item.title, item.description, group.title, item.category, item.name]}
                    onSelect={() => go(`/components/${item.name}`)}
                  >
                    <span className="shrink-0">{item.title}</span>
                    <span className="hidden min-w-0 truncate font-normal text-muted-foreground sm:block">{item.description}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </OpenSearch.Provider>
  )
}

export function SearchButton({ className }: { className?: string }) {
  const open = useContext(OpenSearch)
  return (
    <button
      type="button"
      onClick={open}
      aria-keyshortcuts="Meta+K Control+K /"
      className={cn(
        "press focus-ring flex h-9 items-center gap-2 rounded-full bg-card px-3 text-ui text-muted-foreground transition-colors duration-[160ms] hover:text-foreground",
        className
      )}
    >
      <SearchIcon className="size-4" />
      Quick search
      <Kbd className="ml-auto">⌘K</Kbd>
    </button>
  )
}

export function SearchIconButton() {
  const open = useContext(OpenSearch)
  return (
    <Button variant="ghost" size="icon" aria-label="Search" onClick={open}>
      <SearchIcon />
    </Button>
  )
}
