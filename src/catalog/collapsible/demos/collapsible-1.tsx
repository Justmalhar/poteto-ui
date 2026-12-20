"use client"

import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDownIcon } from "lucide-react"

const earlier = [
  "Can you summarise the Q3 board deck?",
  "Make the summary shorter.",
  "Now turn it into five slides.",
]

export default function CollapsibleDefault() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col gap-2">
      <CollapsibleTrigger render={<Button variant="ghost" size="sm" className="group self-center text-muted-foreground" />}>
        <span className="group-data-panel-open:hidden">Show 3 earlier messages</span>
        <span className="hidden group-data-panel-open:inline">Hide earlier messages</span>
        <ChevronDownIcon data-icon="inline-end" className="transition-transform duration-[220ms] ease-out-soft group-data-panel-open:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col items-end gap-2 pb-2">
          {earlier.map((message) => (
            <p key={message} className="max-w-[85%] rounded-lg bg-wash px-4 py-2.5 text-prose">
              {message}
            </p>
          ))}
        </div>
      </CollapsibleContent>
      <p className="max-w-[85%] self-end rounded-lg bg-wash px-4 py-2.5 text-prose">Add speaker notes to each slide.</p>
    </Collapsible>
  )
}
