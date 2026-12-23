"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { SourceAccess, SourceIcon, SourcePlace, domainOf, hrefOf, type Source } from "@/components/ai/sources"

type InlineCitationProps = Omit<React.ComponentProps<typeof HoverCardTrigger>, "children"> & {
  index: number
  source: Source
}

function InlineCitation({ index, source, className, delay = 200, ...props }: InlineCitationProps) {
  const place = [source.file ?? domainOf(source.url), source.location].filter(Boolean).join(", ")
  const note = source.access === "dead" ? ", link no longer works" : source.access === "sign-in" ? ", needs a sign in" : ""
  const href = hrefOf(source)
  return (
    <HoverCard>
      <HoverCardTrigger
        data-slot="inline-citation"
        href={href}
        // Without an address the link leaves the tab order, and the card with the passage would be out of reach.
        tabIndex={href ? undefined : 0}
        role={href ? undefined : "link"}
        aria-disabled={href ? undefined : true}
        target="_blank"
        rel="noreferrer"
        delay={delay}
        aria-label={`Source ${index}: ${source.title}, ${place}${note}`}
        className={cn(
          "hit-area ms-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-wash px-1 align-[2px] text-meta font-medium text-foreground tabular-nums no-underline outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-firm motion-safe:active:scale-[0.96] focus-visible:shadow-focus data-[popup-open]:bg-wash-on",
          source.access === "dead" && "text-ink-3 line-through",
          className
        )}
        {...props}
      >
        {index}
      </HoverCardTrigger>
      <HoverCardContent side="top" className="flex w-72 flex-col gap-2 p-3">
        <div className="flex items-center gap-2">
          <SourceIcon source={source} />
          <SourcePlace source={source} />
        </div>
        <p className="line-clamp-2 text-label font-medium">{source.title}</p>
        {source.passage ? <q className="line-clamp-6 rounded-sm bg-wash px-2.5 py-2 text-ui font-normal text-pretty">{source.passage}</q> : null}
        {source.description && !source.passage ? (
          <p className="line-clamp-3 text-ui font-normal text-muted-foreground">{source.description}</p>
        ) : null}
        <SourceAccess source={source} />
      </HoverCardContent>
    </HoverCard>
  )
}

export { InlineCitation }
export type { InlineCitationProps }
