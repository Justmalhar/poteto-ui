"use client"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDownIcon, Loader2Icon } from "lucide-react"

export default function CollapsibleDisabled() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Collapsible disabled className="rounded-lg bg-card shadow-ring">
        <CollapsibleTrigger className="flex h-11 w-full items-center gap-2 px-4 text-ui font-medium outline-none disabled:opacity-50 data-disabled:opacity-50">
          <Loader2Icon className="size-4 animate-spin text-ink-3 motion-reduce:animate-none" aria-hidden />
          <span className="flex-1 text-left">Reading 4 files</span>
          <ChevronDownIcon className="size-4 text-ink-3" aria-hidden />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <p className="px-4 pb-4 text-ui text-muted-foreground">Details appear once reading finishes.</p>
        </CollapsibleContent>
      </Collapsible>
      <p className="text-center text-caption text-muted-foreground">Disabled while the step is still running.</p>
    </div>
  )
}
