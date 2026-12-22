"use client"

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { BookOpenIcon, SearchIcon, ShapesIcon, type LucideIcon } from "lucide-react"
import { CommandDialog, Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"
import { GUIDES } from "./guides"
import { searchScore } from "./search-match"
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
    if (value) settle.current = setTimeout(() => router.prefetch(hrefFor(value), { kind: "full" }), 150)
  }

  const go = (href: string) => {
    setOpen(false)
    router.push(href)
  }

  return (
    <OpenSearch.Provider value={() => setOpen(true)}>
      <Groups.Provider value={groups}>{children}</Groups.Provider>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search the docs" description="Find a page or a component" className="top-4 sm:top-1/4 sm:max-w-xl">
        <SearchList groups={groups} onHighlight={warm} onOpen={go} />
      </CommandDialog>
    </OpenSearch.Provider>
  )
}

// A guide's value is its address, a component's value is its name.
const hrefFor = (value: string) => (value.startsWith("/") ? value : `/components/${value}`)

type Entry = { value: string; title: string; description?: string; icon?: LucideIcon; keywords: string[] }

const GUIDE_ENTRIES: Entry[] = [
  ...GUIDES.map(({ href, title, description }) => ({ value: href, title, icon: BookOpenIcon, keywords: [title, description] })),
  { value: "/components", title: "All components", icon: ShapesIcon, keywords: ["All components", "index gallery"] },
]

function SearchList({ groups, onHighlight, onOpen }: { groups: SearchGroup[]; onHighlight: (value: string) => void; onOpen: (href: string) => void }) {
  const [query, setQuery] = useState("")
  const lists: { heading: string; entries: Entry[] }[] = [
    { heading: "Getting started", entries: GUIDE_ENTRIES },
    ...groups.map((group) => ({
      heading: group.title,
      entries: group.items.map(({ name, title, description, category }) => ({
        value: name,
        title,
        description,
        keywords: [title, description, group.title, category, name],
      })),
    })),
  ]
  // cmdk ranks items inside a group but leaves the groups in place, so the best match could sit below a weak one.
  const best = (entries: Entry[]) => Math.max(...entries.map((entry) => searchScore(entry.value, query, entry.keywords)))
  if (query.trim()) lists.sort((a, b) => best(b.entries) - best(a.entries))

  return (
    <Command loop filter={searchScore} onValueChange={onHighlight}>
      <CommandInput placeholder="Search components and guides" onValueChange={setQuery} />
      <CommandList className="max-h-[min(420px,60dvh)]">
        <CommandEmpty>Nothing matches that search.</CommandEmpty>
        {lists.map(({ heading, entries }) => (
          <CommandGroup key={heading} heading={heading}>
            {entries.map(({ value, title, description, icon: Icon, keywords }) => (
              <CommandItem key={value} value={value} keywords={keywords} onSelect={() => onOpen(hrefFor(value))}>
                {Icon && <Icon />}
                <span className="shrink-0">{title}</span>
                {description && <span className="hidden min-w-0 truncate font-normal text-muted-foreground sm:block">{description}</span>}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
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
