"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { LockIcon } from "lucide-react"

export default function AccordionDisabled() {
  return (
    <Accordion defaultValue={["export"]} className="max-w-md">
      <AccordionItem value="export">
        <AccordionTrigger>Export data</AccordionTrigger>
        <AccordionContent>We email a zip of every chat and file within 24 hours.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="sso" disabled>
        <AccordionTrigger>
          <span className="inline-flex items-center gap-2">
            Single sign on
            <LockIcon className="size-3.5 text-ink-3" aria-label="Enterprise only" />
          </span>
        </AccordionTrigger>
        <AccordionContent>Available on the Enterprise plan.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="delete">
        <AccordionTrigger>Delete account</AccordionTrigger>
        <AccordionContent>Removes your workspace, chats and billing history after a 30 day grace period.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
