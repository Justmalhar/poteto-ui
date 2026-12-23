"use client"

import * as React from "react"
import { ChevronDownIcon, FileTextIcon, LockIcon, UnlinkIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"

type Source = {
  url: string
  title: string
  description?: string
  /** File name, for a source that is a file and not a page. It stands where the domain would. */
  file?: string
  /** Where in the source, such as "Page 12" or "Rows 40 to 58". */
  location?: string
  /** The words the answer rests on, quoted exactly. */
  passage?: string
  /** "dead" for a link that no longer opens, "sign-in" for a page that asks for an account. */
  access?: "dead" | "sign-in"
  /** Address of a copy that was kept when the agent read the page. A dead link opens this instead. */
  savedCopy?: string
}

const ACCESS = {
  dead: { icon: UnlinkIcon, label: "Link no longer works" },
  "sign-in": { icon: LockIcon, label: "Needs a sign in" },
} as const

// A dead link must not send anyone to an error page: it opens the saved copy, or nothing.
function hrefOf(source: Source) {
  return source.access === "dead" ? source.savedCopy : source.url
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

function SourceIcon({ source, className }: { source: Source; className?: string }) {
  return (
    <Favicon url={source.url} className={className}>
      {source.file ? <FileTextIcon className="size-3 text-ink-3" /> : undefined}
    </Favicon>
  )
}

function SourceAccess({ source, className }: { source: Source; className?: string }) {
  if (!source.access) return null
  const { icon: Icon, label } = ACCESS[source.access]
  return (
    <span data-slot="source-access" className={cn("inline-flex min-w-0 items-center gap-1 text-caption text-muted-foreground", className)}>
      <Icon aria-hidden className="size-3 shrink-0 text-ink-3" />
      <span>{source.access === "dead" && source.savedCopy ? `${label}. Opens the saved copy` : label}</span>
    </span>
  )
}

function SourceRow({ source, className, ...props }: React.ComponentProps<"a"> & { source: Source }) {
  if (source.file || source.location || source.passage || source.access) return <SourceDetailRow source={source} className={className} {...props} />
  return (
    <a
      data-slot="source-row"
      href={source.url}
      target="_blank"
      rel="noreferrer"
      className={cn(
        "flex min-w-0 items-center gap-2.5 rounded-sm px-2 py-1.5 outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash motion-safe:active:scale-[0.98] focus-visible:shadow-focus",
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

function SourceDetailRow({ source, className, ...props }: React.ComponentProps<"a"> & { source: Source }) {
  const href = hrefOf(source)
  return (
    <a
      data-slot="source-row"
      data-access={source.access}
      href={href}
      role={href ? undefined : "link"}
      target="_blank"
      rel="noreferrer"
      aria-disabled={href ? undefined : true}
      className={cn(
        "@container flex min-w-0 items-start gap-2.5 rounded-sm px-2 py-1.5 outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft focus-visible:shadow-focus",
        href && "hover:bg-wash motion-safe:active:scale-[0.98]",
        className
      )}
      {...props}
    >
      <SourceIcon source={source} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-h-5 min-w-0 flex-col gap-x-2.5 @sm:flex-row @sm:items-center">
          <span className={cn("min-w-0 truncate text-ui/5 font-medium @sm:flex-1", !href && "text-muted-foreground line-through")}>{source.title}</span>
          <SourcePlace source={source} className="@sm:max-w-[45%] @sm:shrink-0" />
        </span>
        {source.passage && <q className="line-clamp-2 text-ui font-normal text-pretty text-muted-foreground">{source.passage}</q>}
        <SourceAccess source={source} />
      </span>
    </a>
  )
}

// The file name gives way before the page number does.
function SourcePlace({ source, className }: { source: Source; className?: string }) {
  return (
    <span className={cn("flex min-w-0 gap-1.5 text-caption text-muted-foreground", className)}>
      <span className="min-w-0 truncate">{source.file ?? domainOf(source.url)}</span>
      {source.location && <span className="shrink-0 text-foreground tabular-nums">{source.location}</span>}
    </span>
  )
}

type SourcesProps = Omit<React.ComponentProps<typeof Collapsible>, "children"> & {
  sources: Source[]
  max?: number
  className?: string
}

// Two passages can come from one file, so the place is part of the key.
const keyOf = (source: Source) => `${source.url} ${source.location ?? ""}`

function Sources({ sources, max = 3, className, ...props }: SourcesProps) {
  const count = sources.length
  return (
    <Collapsible data-slot="sources" className={cn("flex flex-col gap-1", className)} {...props}>
      <CollapsibleTrigger className="group/sources inline-flex h-8 w-fit items-center gap-2 rounded-full bg-wash pr-2.5 pl-1.5 text-ui font-medium outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-firm motion-safe:active:scale-[0.96] focus-visible:shadow-focus data-[panel-open]:bg-wash-on">
        <span className="flex -space-x-1">
          {sources.slice(0, max).map((source) => (
            <SourceIcon key={keyOf(source)} source={source} className="bg-card" />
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
            <li key={keyOf(source)}>
              <SourceRow source={source} />
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}

export { Sources, SourceRow, SourceAccess, SourceIcon, SourcePlace, Favicon, domainOf, hrefOf }
export type { Source, SourcesProps }
