"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { SearchIcon, XIcon, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { FilterBarFacet } from "@/components/dashboard/filter-bar-facet"
import { cn } from "@/lib/utils"

type FilterOption = { value: string; label: string; count?: number; icon?: React.ReactNode }
type FilterFacet = { id: string; label: string; icon?: LucideIcon; options: FilterOption[] }
type FilterValue = { query: string; facets: Record<string, string[]> }

type FilterBarProps = Omit<React.ComponentProps<"div">, "onChange"> & {
  facets: FilterFacet[]
  value: FilterValue
  onValueChange: (value: FilterValue) => void
  searchPlaceholder?: string
  /** Trailing controls, such as a result count or a save button. */
  children?: React.ReactNode
}

const POP = { type: "spring", stiffness: 500, damping: 34, mass: 0.6 } as const

const FOLD = { type: "spring", stiffness: 380, damping: 34, mass: 0.7 } as const

const EMPTY_FILTER: FilterValue = { query: "", facets: {} }

function FilterBar({ facets, value, onValueChange, searchPlaceholder = "Search", className, children, ...props }: FilterBarProps) {
  const reduce = useReducedMotion()
  const setFacet = (id: string, values: string[]) => onValueChange({ ...value, facets: { ...value.facets, [id]: values } })
  const active = facets.filter((f) => (value.facets[f.id] ?? []).length > 0)
  const anything = active.length > 0 || value.query.trim() !== ""

  return (
    <div data-slot="filter-bar" role="search" className={cn("@container/filters flex min-w-0 flex-col gap-2", className)} {...props}>
      <div className="flex flex-wrap items-center gap-1.5">
        <InputGroup className="h-8 min-w-0 flex-1 basis-full @md/filters:max-w-60 @md/filters:basis-auto">
          <InputGroupAddon>
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            aria-label={searchPlaceholder}
            placeholder={searchPlaceholder}
            value={value.query}
            onChange={(e) => onValueChange({ ...value, query: e.target.value })}
            className="text-ui md:text-ui [&::-webkit-search-cancel-button]:hidden"
          />
        </InputGroup>
        {facets.map((f) => (
          <FilterBarFacet key={f.id} facet={f} selected={value.facets[f.id] ?? []} onSelectedChange={(v) => setFacet(f.id, v)} />
        ))}
        {children && <div className="ml-auto flex items-center gap-1.5">{children}</div>}
      </div>
      <AnimatePresence initial={false}>
        {anything && (
          // The negative margin cancels the parent gap, so a folded row takes no height at all.
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0, transition: { duration: reduce ? 0 : 0.16 } }}
            transition={reduce ? { duration: 0 } : FOLD}
            className="-m-1 overflow-hidden px-1"
          >
            <div className="relative flex flex-wrap items-center gap-1.5 py-1" aria-label="Active filters" role="group">
              <AnimatePresence initial={false} mode="popLayout">
                {value.query.trim() && (
                  <FilterChip key="__query" label="Search" text={`"${value.query.trim()}"`} onRemove={() => onValueChange({ ...value, query: "" })} reduce={reduce} />
                )}
                {active.map((f) => {
                  const picked = value.facets[f.id]
                  const labels = f.options.filter((o) => picked.includes(o.value)).map((o) => o.label)
                  return (
                    <FilterChip
                      key={f.id}
                      label={f.label}
                      text={labels.length > 2 ? `${labels[0]} and ${labels.length - 1} more` : labels.join(", ")}
                      onRemove={() => setFacet(f.id, [])}
                      reduce={reduce}
                    />
                  )
                })}
                <motion.div key="__clear" layout={!reduce} transition={reduce ? { duration: 0 } : POP}>
                  <Button variant="ghost" size="xs" onClick={() => onValueChange(EMPTY_FILTER)}>
                    Clear all
                  </Button>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function FilterChip({ ref, label, text, onRemove, reduce }: { ref?: React.Ref<HTMLSpanElement>; label: string; text: string; onRemove: () => void; reduce: boolean | null }) {
  return (
    <motion.span
      ref={ref}
      layout={!reduce}
      initial={{ opacity: 0, scale: reduce ? 1 : 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: reduce ? 1 : 0.9, transition: { duration: reduce ? 0 : 0.12 } }}
      transition={reduce ? { duration: 0 } : POP}
      className="inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-full bg-wash pr-0.5 pl-2.5 text-caption"
    >
      <span className="shrink-0 text-ink-3">{label}</span>
      <span className="min-w-0 truncate font-medium">{text}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label.toLowerCase()} filter`}
        className="focus-ring relative grid size-5 shrink-0 place-items-center rounded-full text-ink-3 outline-none transition-[background-color,color,scale] duration-[160ms] after:absolute after:-inset-2 hover:bg-wash-on hover:text-foreground active:scale-[0.96]"
      >
        <XIcon aria-hidden className="size-3" />
      </button>
    </motion.span>
  )
}

/** Counts each option of `key` across rows, for facet badges. */
function countBy<T>(rows: T[], key: (row: T) => string) {
  const counts: Record<string, number> = {}
  for (const r of rows) counts[key(r)] = (counts[key(r)] ?? 0) + 1
  return counts
}

export { EMPTY_FILTER, FilterBar, countBy }
export type { FilterBarProps, FilterFacet, FilterOption, FilterValue }
