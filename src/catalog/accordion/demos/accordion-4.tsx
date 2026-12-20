"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { BriefcaseIcon, HeartIcon, MapPinIcon } from "lucide-react"

const groups = [
  { id: "work", label: "Work", icon: BriefcaseIcon, items: ["Leads the payments team at a fintech", "Writes TypeScript and Go", "Prefers bullet summaries over prose"] },
  { id: "places", label: "Places", icon: MapPinIcon, items: ["Lives in Lisbon", "Visiting Tokyo in March"] },
  { id: "taste", label: "Preferences", icon: HeartIcon, items: ["Vegetarian", "Likes dry humour in replies"] },
]

export default function AccordionMemory() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-card p-2 shadow-ring">
      <p className="px-4 pt-3 text-caption text-muted-foreground">What the assistant remembers about you</p>
      <Accordion defaultValue={["work"]}>
        {groups.map(({ id, label, icon: Icon, items }) => (
          <AccordionItem key={id} value={id}>
            <AccordionTrigger>
              <span className="inline-flex items-center gap-2.5">
                <Icon className="size-4 text-ink-3" aria-hidden />
                {label}
                <span className="text-caption text-muted-foreground tabular-nums">{items.length}</span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <ul className="flex flex-col gap-1.5 pl-6.5">
                {items.map((item) => (
                  <li key={item} className="text-ui text-foreground">{item}</li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
