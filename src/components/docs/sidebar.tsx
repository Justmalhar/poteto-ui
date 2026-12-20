"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { ChevronDownIcon, SearchIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type SidebarGroup = {
  tier: string
  title: string
  items: { name: string; title: string; release: string }[]
}

export function SidebarNav({ groups, onNavigate }: { groups: SidebarGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname()
  const [closed, setClosed] = useState<Record<string, boolean>>({})
  return (
    <nav aria-label="Components" className="flex flex-col gap-5">
      <Link
        href="/components"
        onClick={onNavigate}
        className={cn(
          "flex h-[34px] items-center rounded-sm px-3 text-ui transition-colors duration-[160ms] hover:bg-wash",
          pathname === "/components" && "bg-wash-firm font-medium"
        )}
      >
        All components
      </Link>
      {groups.map((group) => {
        const open = !closed[group.tier]
        return (
          <div key={group.tier} className="flex flex-col gap-1">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setClosed((state) => ({ ...state, [group.tier]: open }))}
              className="focus-ring flex h-7 items-center justify-between rounded-sm px-3 text-caption font-medium tracking-[0.04em] text-muted-foreground uppercase"
            >
              {group.title}
              <ChevronDownIcon className={cn("size-3.5 transition-transform duration-[220ms]", !open && "-rotate-90")} />
            </button>
            {open && (
              <ul className="ml-4 flex flex-col gap-px border-l border-rule pl-2">
                {group.items.map((item) => {
                  const href = `/components/${item.name}`
                  const active = pathname === href
                  return (
                    <li key={item.name}>
                      <Link
                        href={href}
                        onClick={onNavigate}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "focus-ring flex h-[34px] items-center justify-between rounded-sm px-3 text-ui transition-colors duration-[160ms] hover:bg-wash",
                          active && "bg-wash-firm font-medium"
                        )}
                      >
                        {item.title}
                        {item.release !== "v0.1" && <span className="text-meta text-muted-foreground">Soon</span>}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )
      })}
    </nav>
  )
}

export function DocsSidebar({ groups }: { groups: SidebarGroup[] }) {
  return (
    <aside className="sticky top-0 hidden h-svh w-[288px] shrink-0 p-3 lg:block">
      <div className="flex h-full flex-col rounded-xl bg-stage">
        <div className="flex flex-col gap-3 p-3">
          <Link href="/components" className="flex h-9 items-center gap-2 px-2 font-display text-title font-semibold">
            <span aria-hidden className="grid size-6 place-items-center rounded-full bg-primary text-meta text-primary-foreground">P</span>
            Poteto UI
          </Link>
          <button
            type="button"
            className="focus-ring flex h-9 items-center gap-2 rounded-full bg-wash px-3 text-ui text-muted-foreground transition-colors duration-[160ms] hover:bg-wash-firm"
          >
            <SearchIcon className="size-4" />
            Quick search
            <kbd className="ml-auto rounded-xs bg-wash px-1.5 font-mono text-meta">⌘K</kbd>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">
          <SidebarNav groups={groups} />
        </div>
      </div>
    </aside>
  )
}
