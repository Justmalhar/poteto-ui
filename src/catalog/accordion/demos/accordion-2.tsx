"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export default function AccordionMultiple() {
  return (
    <Accordion multiple defaultValue={["context", "tools"]} className="max-w-md">
      <AccordionItem value="context">
        <AccordionTrigger>Context window</AccordionTrigger>
        <AccordionContent>200,000 tokens. Older turns compact into a summary once the window is 90 percent full.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="tools">
        <AccordionTrigger>Tools</AccordionTrigger>
        <AccordionContent>Web search, code interpreter and file reading are on for this project.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="limits">
        <AccordionTrigger>Rate limits</AccordionTrigger>
        <AccordionContent>80 messages every 3 hours on the Plus plan. Limits reset on a rolling window.</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}
