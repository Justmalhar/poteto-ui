"use client"

import * as React from "react"
import { BanIcon, ChevronRightIcon, CircleSlashIcon, GlobeIcon, SearchIcon, SearchXIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Favicon, domainOf, type Source } from "@/components/ai/sources"

type WebSearchResult = Source & {
  /** Leave out for a page the agent read. "refused" when the site turned it away, "skipped" when it chose not to open it. */
  outcome?: "refused" | "skipped"
  /** Why, in a few words, such as "The site blocks automated visitors". */
  reason?: string
}

type WebSearchQuery = {
  query: string
  results: WebSearchResult[]
  /** The search came back with nothing. Without it, a query with no results reads as still waiting. */
  empty?: boolean
}

type WebSearchProps = Omit<React.ComponentProps<typeof Collapsible>, "children"> & {
  queries: WebSearchQuery[]
  searching?: boolean
  className?: string
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

const OUTCOME = {
  refused: { icon: BanIcon, label: "Refused" },
  skipped: { icon: CircleSlashIcon, label: "Skipped" },
} as const

function WebSearchUnread({ result, outcome }: { result: WebSearchResult; outcome: keyof typeof OUTCOME }) {
  const { icon: Icon, label } = OUTCOME[outcome]
  return (
    <a
      data-outcome={outcome}
      href={result.url}
      target="_blank"
      rel="noreferrer"
      className="flex min-w-0 gap-2 rounded-sm px-1.5 py-1 outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash active:scale-[0.98] focus-visible:shadow-focus"
    >
      <span className="flex h-5 shrink-0 items-center">
        <Favicon url={result.url} className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex h-5 min-w-0 items-center gap-2">
          <span className="min-w-0 flex-1 truncate text-ui text-muted-foreground">{result.title}</span>
          <span className="max-w-[45%] shrink-0 truncate text-caption text-muted-foreground">{domainOf(result.url)}</span>
        </span>
        <span className="flex min-w-0 gap-1 text-caption text-muted-foreground">
          <Icon aria-hidden className="mt-0.5 size-3 shrink-0 text-ink-3" />
          <span className="min-w-0 text-pretty wrap-break-word">
            <span className="font-medium text-foreground">{label}</span>
            {result.reason && `: ${result.reason}`}
          </span>
        </span>
      </span>
    </a>
  )
}

// Uncontrolled, it stays open while searching and folds to its summary when the search ends.
function WebSearch({
  queries,
  searching = false,
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...props
}: WebSearchProps) {
  const [openState, setOpenState] = React.useState(defaultOpen ?? searching)
  const [wasSearching, setWasSearching] = React.useState(searching)
  if (wasSearching !== searching) {
    setWasSearching(searching)
    setOpenState(searching)
  }
  const results = queries.flatMap((q) => q.results)
  const unread = results.filter((result) => result.outcome).length
  const pages = results.length - unread
  const nothing = queries.length > 0 && queries.every((q) => q.empty && q.results.length === 0)
  return (
    <Collapsible
      data-slot="web-search"
      data-searching={searching || undefined}
      open={open ?? openState}
      onOpenChange={(next, details) => {
        setOpenState(next)
        onOpenChange?.(next, details)
      }}
      className={cn("flex flex-col", className)}
      {...props}
    >
      <CollapsibleTrigger
        className={cn(
          "group/web-search -mx-2 inline-flex h-8 w-fit items-center gap-1.5 rounded-full px-2 text-ui font-medium text-muted-foreground outline-none transition-[color,background-color,scale] duration-[160ms] ease-out-soft hover:text-foreground active:scale-[0.96] focus-visible:shadow-focus",
          // The longer summary wraps in a narrow column.
          unread > 0 && "h-auto min-h-8 rounded-sm text-left [&>svg]:shrink-0"
        )}
      >
        <GlobeIcon aria-hidden className="size-3.5 text-ink-3" />
        {searching ? (
          <span className="text-shimmer">Searching the web</span>
        ) : (
          <span className="tabular-nums">
            Searched {plural(queries.length, "query", "queries")}, {nothing ? "found nothing" : <>read {plural(pages, "page", "pages")}</>}
            {unread > 0 && `, ${unread} not read`}
          </span>
        )}
        <ChevronRightIcon
          aria-hidden
          className="size-3.5 text-ink-3 transition-transform duration-[260ms] ease-out-soft group-data-[panel-open]/web-search:rotate-90 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      {/* The bleed keeps the links' focus ring clear of the panel clip. */}
      <CollapsibleContent className="-mx-1 px-1">
        <ol aria-live="polite" aria-busy={searching} className="flex flex-col gap-2 pt-1 pb-2">
          {queries.map((q, i) => {
            const live = searching && i === queries.length - 1 && q.results.length === 0 && !q.empty
            return (
              <li
                key={i}
                className="flex flex-col gap-0.5 animate-in fade-in-0 slide-in-from-top-1 duration-[220ms] ease-out-soft motion-reduce:animate-none"
              >
                <div className="flex h-7 items-center gap-2 text-ui font-medium">
                  <SearchIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                  <span className={cn("truncate", live && "text-shimmer")}>{q.query}</span>
                </div>
                {q.empty && q.results.length === 0 && (
                  <p className="flex h-7 items-center gap-2 pl-5.5 text-ui font-normal text-muted-foreground">
                    <SearchXIcon aria-hidden className="size-3.5 shrink-0 text-ink-3" />
                    No results
                  </p>
                )}
                {q.results.length > 0 ? (
                  <ul className="flex flex-col pl-4">
                    {q.results.map((source) => (
                      <li
                        key={source.url}
                        className="animate-in fade-in-0 zoom-in-95 slide-in-from-top-1 duration-[260ms] ease-pop motion-reduce:animate-none"
                      >
                        {source.outcome ? <WebSearchUnread result={source} outcome={source.outcome} /> : <a
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex h-7 min-w-0 items-center gap-2 rounded-sm px-1.5 outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash active:scale-[0.98] focus-visible:shadow-focus"
                        >
                          <Favicon url={source.url} className="size-4" />
                          <span className="min-w-0 flex-1 truncate text-ui">{source.title}</span>
                          <span className="max-w-[45%] shrink-0 truncate text-caption text-muted-foreground">{domainOf(source.url)}</span>
                        </a>}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ol>
      </CollapsibleContent>
    </Collapsible>
  )
}

export { WebSearch }
export type { WebSearchProps, WebSearchQuery, WebSearchResult }
