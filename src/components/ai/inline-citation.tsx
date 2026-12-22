"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { Favicon, domainOf, type Source } from "@/components/ai/sources"

type InlineCitationProps = Omit<React.ComponentProps<typeof HoverCardTrigger>, "children"> & {
  index: number
  source: Source
}

function InlineCitation({ index, source, className, delay = 200, ...props }: InlineCitationProps) {
  const domain = domainOf(source.url)
  return (
    <HoverCard>
      <HoverCardTrigger
        data-slot="inline-citation"
        href={source.url}
        target="_blank"
        rel="noreferrer"
        delay={delay}
        aria-label={`Source ${index}: ${source.title}, ${domain}`}
        className={cn(
          "hit-area ms-0.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-wash px-1 align-[2px] text-meta font-medium text-foreground tabular-nums no-underline outline-none transition-[background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash-firm motion-safe:active:scale-[0.96] focus-visible:shadow-focus data-[popup-open]:bg-wash-on",
          className
        )}
        {...props}
      >
        {index}
      </HoverCardTrigger>
      <HoverCardContent side="top" className="flex w-72 flex-col gap-2 p-3">
        <div className="flex items-center gap-2">
          <Favicon url={source.url} />
          <span className="min-w-0 truncate text-caption text-muted-foreground">{domain}</span>
        </div>
        <p className="line-clamp-2 text-label font-medium">{source.title}</p>
        {source.description ? (
          <p className="line-clamp-3 text-ui font-normal text-muted-foreground">{source.description}</p>
        ) : null}
      </HoverCardContent>
    </HoverCard>
  )
}

export { InlineCitation }
export type { InlineCitationProps }
