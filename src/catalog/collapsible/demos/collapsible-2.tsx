"use client"

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronRightIcon } from "lucide-react"

export default function CollapsibleOpen() {
  return (
    <Collapsible defaultOpen className="w-full max-w-md">
      <CollapsibleTrigger className="group press flex items-center gap-1.5 rounded-full py-1 pr-2 text-ui font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:shadow-focus">
        <ChevronRightIcon className="size-4 transition-transform duration-[220ms] ease-out-soft group-data-panel-open:rotate-90 motion-reduce:transition-none" aria-hidden />
        Thought for 8 seconds
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="mt-2 ml-2 rounded-md bg-wash-faint px-4 py-3 text-ui text-muted-foreground">
          The user wants a price comparison. I should check both vendors&apos; current plans, normalise to monthly cost per seat, then flag the annual discount separately.
        </p>
      </CollapsibleContent>
    </Collapsible>
  )
}
