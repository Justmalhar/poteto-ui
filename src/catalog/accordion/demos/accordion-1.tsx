"use client"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  { q: "Which model answers my messages?", a: "Poteto Large by default. Pick another from the model menu above the composer at any time." },
  { q: "Are my chats used for training?", a: "Not unless you turn on Improve the model in Data controls. Workspace chats are never used." },
  { q: "How long is a conversation kept?", a: "Until you delete it. Archived chats stay searchable and count toward your storage." },
]

export default function AccordionDefault() {
  return (
    <Accordion defaultValue={[faqs[0].q]} className="max-w-md">
      {faqs.map((faq) => (
        <AccordionItem key={faq.q} value={faq.q}>
          <AccordionTrigger>{faq.q}</AccordionTrigger>
          <AccordionContent>{faq.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
