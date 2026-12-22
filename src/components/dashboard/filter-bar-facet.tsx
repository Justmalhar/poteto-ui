"use client"

import * as React from "react"
import { ChevronDownIcon, SearchIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { FilterFacet } from "@/components/dashboard/filter-bar"
import { cn } from "@/lib/utils"

const num = new Intl.NumberFormat("en-US")

function FilterBarFacet({
  facet,
  selected,
  onSelectedChange,
}: {
  facet: FilterFacet
  selected: string[]
  onSelectedChange: (values: string[]) => void
}) {
  const [query, setQuery] = React.useState("")
  const listId = React.useId()
  const q = query.trim().toLowerCase()
  const options = q ? facet.options.filter((o) => o.label.toLowerCase().includes(q)) : facet.options
  const Icon = facet.icon

  const toggle = (value: string, on: boolean) =>
    onSelectedChange(on ? [...selected, value] : selected.filter((v) => v !== value))

  // Arrow keys hop between the checkboxes so a long list is not a wall of Tab stops.
  const onListKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    const boxes = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[role=checkbox]"))
    if (!boxes.length) return
    e.preventDefault()
    const at = boxes.indexOf(document.activeElement as HTMLElement)
    const next = e.key === "ArrowDown" ? (at + 1) % boxes.length : at <= 0 ? boxes.length - 1 : at - 1
    boxes[next].focus()
  }

  return (
    <Popover onOpenChange={(open) => !open && setQuery("")}>
      <PopoverTrigger
        render={
          <Button variant={selected.length ? "secondary" : "outline"} size="sm" className={cn("h-8", selected.length && "bg-wash-on")} />
        }
      >
        {Icon && <Icon data-icon="inline-start" className="hidden @md/filters:block" />}
        {facet.label}
        {selected.length > 0 && (
          <span className="grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-meta text-primary-foreground tabular-nums">
            {selected.length}
            <span className="sr-only"> selected</span>
          </span>
        )}
        <ChevronDownIcon aria-hidden className="text-ink-3" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 gap-1 p-1.5" onKeyDown={onListKeyDown}>
        <label className="flex h-8 items-center gap-2 rounded-sm px-2 shadow-ring focus-within:shadow-[0_0_0_1px_var(--ring)]">
          <SearchIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${facet.label.toLowerCase()}`}
            aria-label={`Search ${facet.label.toLowerCase()}`}
            aria-controls={listId}
            className="h-full min-w-0 flex-1 bg-transparent text-ui outline-none placeholder:text-muted-foreground"
          />
        </label>
        <div id={listId} role="group" aria-label={facet.label} className="flex max-h-64 flex-col overflow-y-auto pt-1">
          {options.map((o) => {
            const on = selected.includes(o.value)
            return (
              <label
                key={o.value}
                className="flex h-9 shrink-0 cursor-default items-center gap-2.5 rounded-sm px-2 text-ui font-medium transition-colors duration-[160ms] hover:bg-wash-firm has-[:focus-visible]:bg-wash-firm"
              >
                <Checkbox checked={on} onCheckedChange={(v) => toggle(o.value, v)} className="focus-visible:shadow-none" />
                {o.icon}
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.count !== undefined && <span className="text-caption text-muted-foreground tabular-nums">{num.format(o.count)}</span>}
              </label>
            )
          })}
          {options.length === 0 && <p className="px-2 py-3 text-center text-caption text-muted-foreground">No {facet.label.toLowerCase()} match</p>}
        </div>
        {selected.length > 0 && (
          <Button variant="ghost" size="sm" className="mt-0.5 justify-center" onClick={() => onSelectedChange([])}>
            Clear {facet.label.toLowerCase()}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  )
}

export { FilterBarFacet }
