"use client"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDownIcon, GlobeIcon } from "lucide-react"

const sources = [
  { title: "Pricing plans compared", host: "vendor-a.com" },
  { title: "Team plan FAQ", host: "vendor-b.io" },
  { title: "SaaS pricing benchmarks 2026", host: "openview.co" },
]

export default function CollapsibleToolCall() {
  return (
    <Collapsible className="w-full max-w-sm rounded-lg bg-card shadow-ring">
      <CollapsibleTrigger className="group flex h-11 w-full items-center gap-2.5 rounded-lg px-4 text-ui font-medium outline-none transition-colors duration-[160ms] hover:bg-wash-faint focus-visible:shadow-focus">
        <GlobeIcon className="size-4 text-ink-3" aria-hidden />
        <span className="flex-1 text-left">Searched the web</span>
        <span className="text-caption text-muted-foreground tabular-nums">3 sources</span>
        <ChevronDownIcon className="size-4 text-ink-3 transition-transform duration-[220ms] ease-out-soft group-data-panel-open:rotate-180 motion-reduce:transition-none" aria-hidden />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul className="flex flex-col gap-1 px-2 pb-2">
          {sources.map((source) => (
            <li key={source.host} className="flex h-10 items-center justify-between gap-3 rounded-sm px-2 hover:bg-wash">
              <span className="truncate text-ui">{source.title}</span>
              <span className="shrink-0 text-caption text-muted-foreground">{source.host}</span>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  )
}
