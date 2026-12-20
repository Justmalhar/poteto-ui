"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

type Source = {
  url: string
  title: string
  description?: string
}

function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

// ponytail: a letter on a wash circle stands in for the site icon so nothing fetches; pass children to use a real <img>
function Favicon({
  url,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { url: string }) {
  return (
    <span
      data-slot="favicon"
      aria-hidden
      className={cn(
        "relative inline-flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full bg-wash text-meta font-medium text-ink-2 uppercase shadow-ring-inset select-none",
        className
      )}
      {...props}
    >
      {children ?? domainOf(url).charAt(0)}
    </span>
  )
}

function SourceRow({ source, className, ...props }: React.ComponentProps<"a"> & { source: Source }) {
  return (
    <a
      data-slot="source-row"
      href={source.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-sm px-2 py-1.5 outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash active:scale-[0.98] focus-visible:shadow-focus",
        className
      )}
      {...props}
    >
      <Favicon url={source.url} />
      <span className="min-w-0 flex-1 truncate text-ui font-medium">{source.title}</span>
      <span className="max-w-[45%] shrink-0 truncate text-caption text-muted-foreground">{domainOf(source.url)}</span>
    </a>
  )
}

type SourcesProps = Omit<React.ComponentProps<typeof Collapsible>, "children"> & {
  sources: Source[]
  max?: number
  className?: string
}

function Sources({ sources, max = 3, className, ...props }: SourcesProps) {
  const count = sources.length
  return (
    <Collapsible data-slot="sources" className={cn("flex flex-col gap-1", className)} {...props}>
      <CollapsibleTrigger className="group/sources inline-flex h-8 w-fit items-center gap-2 rounded-full bg-wash pr-2.5 pl-1.5 text-ui font-medium outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-firm active:scale-[0.96] focus-visible:shadow-focus data-[panel-open]:bg-wash-on">
        <span className="flex -space-x-1.5">
          {sources.slice(0, max).map((source) => (
            <Favicon key={source.url} url={source.url} className="shadow-[0_0_0_2px_var(--card)]" />
          ))}
        </span>
        <span className="tabular-nums">
          {count} {count === 1 ? "source" : "sources"}
        </span>
        <ChevronDownIcon
          aria-hidden
          className="size-3.5 text-ink-3 transition-transform duration-[260ms] ease-out-soft group-data-[panel-open]/sources:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="flex flex-col pt-1">
          {sources.map((source) => (
            <li key={source.url}>
              <SourceRow source={source} />
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

export { Sources, SourceRow, Favicon, domainOf }
export type { Source, SourcesProps }
